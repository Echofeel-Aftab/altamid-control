import { Inject, Injectable, Optional } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { ControlError } from './errors';
import { SettingsService } from './settings.service';
import { asArray, nowSql } from './util';

export interface CrmConnection {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  hasApiKey: boolean;
  provider: string;
  lastSyncAt: string;
  lastError: string;
}

@Injectable()
export class CrmSyncService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Optional() @Inject(SettingsService) private readonly settings: SettingsService | null = null,
  ) {}

  async connection(): Promise<CrmConnection> {
    if (!this.settings) {
      return { enabled: false, baseUrl: '', apiKey: '', hasApiKey: false, provider: 'office', lastSyncAt: '', lastError: '' };
    }
    return this.settings.crmConnection();
  }

  async saveConnection(actorId: string, body: Record<string, unknown>, ip: string): Promise<CrmConnection> {
    if (!this.settings) throw new ControlError(500, 'unavailable', 'Settings are not available.');
    await this.settings.saveCrmConnection(actorId, body, ip);
    return this.connection();
  }

  async testConnection(): Promise<{ ok: boolean; message: string }> {
    const cfg = await this.connection();
    if (!cfg.baseUrl) {
      return { ok: false, message: 'Enter the CRM base URL first (for example https://crm.example.com).' };
    }
    if (!cfg.apiKey && !cfg.hasApiKey) {
      return { ok: false, message: 'Paste a CRM Integration API key with customer, invoice, and payment write scopes.' };
    }
    try {
      const res = await this.request('POST', '/api/v1/customers', {
        company_name: 'Altamid Control connection test',
        contact_person: 'Control',
        email: 'control-test@altamidsolutions.com',
        phone: '',
        notes: 'Dry connection probe from Altamid Control. Safe to delete.',
        external_id: 'control-probe-' + Date.now(),
        provider: cfg.provider || 'office',
        dry_run: true,
      });
      if (res.ok || res.status === 201 || res.status === 200) {
        await this.settings?.putCrmMeta('', '');
        return { ok: true, message: 'CRM accepted the API key. Billing sync is ready.' };
      }
      const message = String(res.body?.message || res.body?.error || 'CRM rejected the request (' + res.status + ').');
      await this.settings?.putCrmMeta('', message);
      return { ok: false, message };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reach the CRM.';
      await this.settings?.putCrmMeta('', message);
      return { ok: false, message };
    }
  }

  async syncSubscription(subId: string): Promise<void> {
    const cfg = await this.connection();
    if (!cfg.enabled || !cfg.baseUrl || (!cfg.apiKey && !cfg.hasApiKey)) return;

    const row = await this.db.one(
      `SELECT s.*, p.code AS product_code, p.name AS product_name,
              pl.name AS plan_name, pl.code AS plan_code, pl.billing_period,
              c.name AS customer_name, c.contact_name, c.contact_email, c.phone AS customer_phone
       FROM subscriptions s
       JOIN products p ON p.id = s.product_id
       JOIN plans pl ON pl.id = s.plan_id
       JOIN customers c ON c.id = s.customer_id
       WHERE s.id = ?`,
      [subId],
    );
    if (!row) return;

    const provider = cfg.provider || 'office';
    const externalCustomer = 'control-customer-' + String(row.customer_id);
    const periodKey = String(row.starts_at).slice(0, 10) + '_' + String(row.ends_at).slice(0, 10);
    const externalInvoice = 'control-sub-' + subId + '-' + periodKey;
    const bindings = asArray(row.bindings);
    const description =
      String(row.product_name || 'Product') +
      ' · ' +
      String(row.plan_name || 'Plan') +
      (bindings.length ? ' · ' + String(bindings[0]) : '');

    try {
      const customerRes = await this.request('POST', '/api/v1/customers', {
        company_name: String(row.customer_name || 'Customer'),
        contact_person: String(row.contact_name || ''),
        email: String(row.contact_email || ''),
        phone: String(row.customer_phone || ''),
        notes: 'Synced from Altamid Control subscription ' + subId,
        external_id: externalCustomer,
        provider,
      });
      if (!customerRes.ok && customerRes.status >= 400) {
        throw new Error(String(customerRes.body?.message || 'Customer sync failed (' + customerRes.status + ')'));
      }
      const customerId = Number(customerRes.body?.customer_id || customerRes.body?.id || 0);

      const amount = Number(row.purchase_amount || 0);
      const invoiceRes = await this.request('POST', '/api/v1/invoices', {
        customer_id: customerId || undefined,
        customer_external_id: externalCustomer,
        invoice_date: String(row.starts_at).slice(0, 10),
        due_date: String(row.ends_at).slice(0, 10),
        status: String(row.status) === 'cancelled' || String(row.status) === 'revoked' ? 'cancelled' : 'unpaid',
        notes: description,
        currency: 'INR',
        external_id: externalInvoice,
        provider,
        lines: [
          {
            description,
            quantity: Math.max(1, Number(row.periods || 1)),
            unit_price: amount,
            amount,
          },
        ],
        subtotal: amount,
        discount_amount: Number(row.discount_amount || 0),
        tax_amount: 0,
        grand_total: amount,
      });
      if (!invoiceRes.ok && invoiceRes.status >= 400) {
        throw new Error(String(invoiceRes.body?.message || 'Invoice sync failed (' + invoiceRes.status + ')'));
      }

      await this.settings?.putCrmMeta(nowSql(), '');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'CRM sync failed';
      await this.settings?.putCrmMeta('', message);
      throw error;
    }
  }

  private async request(
    method: string,
    path: string,
    body: Record<string, unknown>,
  ): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
    const cfg = await this.connection();
    const base = cfg.baseUrl.replace(/\/$/, '');
    const key = cfg.apiKey;
    if (!key) throw new Error('CRM API key is missing.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(base + path, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: 'Bearer ' + key,
          'X-Api-Key': key,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      let parsed: Record<string, unknown> = {};
      const text = await res.text();
      try {
        parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
      } catch {
        parsed = { message: text.slice(0, 240) };
      }
      return { ok: Boolean(parsed.ok) || res.ok, status: res.status, body: parsed };
    } finally {
      clearTimeout(timer);
    }
  }
}
