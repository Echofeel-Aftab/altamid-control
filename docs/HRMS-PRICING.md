# Altamid HRMS pricing (sell sheet)

Positioning: cheapest credible India HR + payroll for 10–200 employees. Modules unlock from Altamid Control. GST and setup excluded below.

## Base plans (`hrms-payroll`)

| Plan code | Name | Monthly price | Included seats | Then |
|---|---|---|---|---|
| `essentials` | People | ₹799 | 25 | ₹29 / employee |
| `payroll` | Payroll | ₹1,999 | 50 | ₹39 / employee |
| `enterprise` | Business | Custom | Quote | All modules + API + AI + biometric pack |

Annual: pay 10 months (2 free). Seat limits enforce from purchased seats by default.

### Example bills vs market (public list, verify before quoting)

| Headcount | Altamid Payroll | greytHR Essential | Keka floor |
|---|---|---|---|
| 25 | People ₹799 | ₹2,495 | ~₹6,999+ |
| 50 | Payroll ₹1,999 | ₹2,495 | ~₹6,999+ |
| 100 | ₹1,999 + 50×39 = **₹3,949** | Growth ₹4,495+ | ~₹6,999–9,999 |

## Paid add-ons

| Code | Name | Price |
|---|---|---|
| `addon-hiring` | Hiring | ₹25 / emp |
| `addon-performance` | Performance | ₹29 / emp |
| `addon-surveys` | Surveys | ₹15 / emp |
| `addon-succession` | Succession | ₹19 / emp |
| `addon-assets` | Assets desk | ₹15 / emp |
| `addon-devices` | Punch readers + live | ₹19 / emp |
| `addon-ai` | AI assistant | ₹35 / emp |
| `addon-api` | Company API | ₹999 flat |

Extra outlets stay as outlet subscriptions on the customer page.

## How staff sell it

1. Create customer → add `hrms-payroll` subscription → choose People or Payroll → set seats purchased.
2. Issue license key → customer pastes it in HRMS Settings → Licence.
3. Attach add-ons on the subscription page when the customer wants Hiring, Performance, AI, API, etc.
4. Next HRMS lease check (≤15 minutes) unlocks or locks modules without a code deploy.

## Future modules

1. Add entitlement key to `hrms-entitlements.ts` (Control + HRMS mirror).
2. Assign to a plan pack or new add-on in catalog.
3. Gate the desk with Access ∩ entitlement in HRMS.
