# Banks and Level 2

Pakistan has 33 scheduled banks (29 Pakistani, 4 foreign; SBP, June 2026). **All 33 work with Level 1.**

## Level 2: business accounts with a bank connection

In Level 2 the draft sits inside the bank as "pending approval" and history comes from the bank's statement feed. Payad is the **Inputter only**; the owner is the Approver. Payad still never sends.

Banks with a publicly documented API, host-to-host or developer portal for business customers (researched Dec 2026):

| Bank | Offer | Source |
| --- | --- | --- |
| HBL | HBL Pay Business Banking: SFTP host-to-host, API connectivity, corporate mobile app to authorize | https://www.hbl.com/cashmanagement |
| UBL | Host to Host Integration, API Integration, SWIFT reporting, alerts | https://ubldigital.com/Banking/Transaction-Banking/CorporateReportingAndChannelManagement |
| Meezan | eBiz+: single/bulk payments, host-to-host with ERP | https://www.meezanbank.com/?p=203 |
| Bank Alfalah | Public developer portal: funds transfer, accounts APIs, sandbox | https://developer.bankalfalah.com/HowItWorks |
| Allied Bank | Open banking portal: account title fetch, funds transfer | https://www.abl.com/personal/digital-banking-services/allied-bank-open-banking/ |
| JS Bank | JS Connect: API or SFTP input, Inputter / Verifier / Approver roles | https://jsconnect.jsbl.com/ADMIN_MGMT/Aggrement/CashManagementFAQs.pdf |
| BankIslami | aik Connect open banking portal on Raast | https://propakistani.pk/2026/08/29/aik-by-bankislami-launches-pakistans-first-ever-shariah-compliant-open-banking-platform-aik-connect/ |
| Citibank Pakistan | CitiConnect host-to-host | https://www.citibank.com/icg/sa/emea/pakistan/tts/payments/ |
| MCB | Corporate PayDirect portal; API not confirmed publicly, ask RM | https://www.mcb.com.pk/business/corporate-banking/transaction-banking/payments |

Nothing public found for NBP, Bank AL Habib, Faysal, Askari, HabibMetro, Dubai Islamic, Bank of Punjab, Standard Chartered and others. Ask their relationship managers.

## How a connection happens (per bank)

1. Client's company asks its RM for "API or host-to-host access with maker-checker."
2. Company signs the bank's channel agreement; Payad set up as Inputter only, owner as Approver.
3. Bank issues credentials locked to Payad's server IPs. Sandbox, then production.
4. Payad submits drafts; owner approves in the bank app; Payad reads status and statements.

Expect 4-12 weeks per bank, mostly paperwork. Start with the bank most early customers use.

## Possible shortcuts (to verify)

- **Haball:** licensed Raast PISP, multi-bank B2B payments. Could be one partner instead of many banks.
- **Raast Business API licensees** (reported: 1LINK, Finja, NayaPay, SadaPay Business, PayFast). Source unverified; check SBP and the companies directly.
