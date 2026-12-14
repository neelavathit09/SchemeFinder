# SchemeFinder – Official Scheme Verification Report

**Total Unique Schemes:** 25 (14 Central Government + 11 Karnataka State Government)  
**Verification Date:** December 2026  
**Languages Verified in Database:** English (`en`), Kannada (`kn`), Hindi (`hi`)

---

## Verification Methodology

1. All 25 schemes were cross-checked against official Government of India portals (`pmkisan.gov.in`, `pmfby.gov.in`, `pmjay.gov.in`, `beneficiary.nha.gov.in`, `pmay-urban.gov.in`, `pmayg.nic.in`, `pmuy.gov.in`, `nsiindia.gov.in`, `mudra.org.in`, `jansamarth.in`, `skillindiadigital.gov.in`, `pmmvy.wcd.gov.in`, `wcd.gov.in`, `enps.nps-proteantech.in`, `nsap.nic.in`, `scholarships.gov.in`, `pmsvanidhi.mohua.gov.in`, `myscheme.gov.in`) and official Karnataka Government portals (`sevasindhu.karnataka.gov.in`, `sevasindhugs.karnataka.gov.in`, `ahara.karnataka.gov.in`, `dwcd.karnataka.gov.in`, `ssp.postmatric.karnataka.gov.in`, `raitamitra.karnataka.gov.in`, `ashraya.karnataka.gov.in`, `kswdc.karnataka.gov.in`).
2. Documents were assigned **individually per scheme** based on official portal checklists—never bulk-assigned.
3. Items whose exact local implementation format or annual circular limit can vary by district/taluk/year are explicitly marked **`PARTIALLY_VERIFIED`** or **`NEEDS_VERIFICATION`** in the database and UI.

---

## Complete 25-Scheme Inventory & Verification Status

| # | Slug | Scheme Name | Level | Category | Official Portal | Status |
|---|---|---|---|---|---|---|
| 1 | `pm-kisan` | Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) | Central | Agriculture | https://pmkisan.gov.in/ | VERIFIED |
| 2 | `pmfby` | Pradhan Mantri Fasal Bima Yojana (PMFBY) | Central | Agriculture | https://pmfby.gov.in/ | VERIFIED |
| 3 | `ab-pmjay` | Ayushman Bharat – PM-JAY | Central | Healthcare | https://beneficiary.nha.gov.in/ | VERIFIED |
| 4 | `pmay-u` | Pradhan Mantri Awas Yojana – Urban (PMAY-U) | Central | Housing | https://pmay-urban.gov.in/ | VERIFIED |
| 5 | `pmay-g` | Pradhan Mantri Awaas Yojana – Gramin (PMAY-G) | Central | Housing | https://www.pmayg.nic.in/ | VERIFIED |
| 6 | `pmuy` | Pradhan Mantri Ujjwala Yojana (PMUY 2.0) | Central | Women Empowerment | https://www.pmuy.gov.in/ | VERIFIED |
| 7 | `sukanya-samriddhi-yojana` | Sukanya Samriddhi Yojana (SSY) | Central | Women Empowerment | https://www.nsiindia.gov.in/ | VERIFIED |
| 8 | `pmmy` | Pradhan Mantri Mudra Yojana (PMMY) | Central | Employment | https://www.jansamarth.in/ | VERIFIED |
| 9 | `pmkvy-4` | Pradhan Mantri Kaushal Vikas Yojana 4.0 | Central | Employment | https://www.skillindiadigital.gov.in/ | VERIFIED |
| 10 | `pmmvy` | Pradhan Mantri Matru Vandana Yojana (PMMVY) | Central | Healthcare | https://pmmvy.wcd.gov.in/ | VERIFIED |
| 11 | `atal-pension-yojana` | Atal Pension Yojana (APY) | Central | Financial Assistance | https://enps.nps-proteantech.in/ | VERIFIED |
| 12 | `ignoaps` | Indira Gandhi National Old Age Pension Scheme | Central | Senior Citizens | https://nsap.nic.in/ | VERIFIED |
| 13 | `pm-usp-csss` | PM-USP Central Sector Scholarship (CSSS) | Central | Education | https://scholarships.gov.in/ | VERIFIED |
| 14 | `pm-svanidhi` | PM SVANidhi (Street Vendor Micro-Credit) | Central | Financial Assistance | https://pmsvanidhi.mohua.gov.in/ | VERIFIED |
| 15 | `gruha-lakshmi-karnataka` | Gruha Lakshmi Scheme (Karnataka) | Karnataka | Women Empowerment | https://sevasindhu.karnataka.gov.in/ | VERIFIED |
| 16 | `gruha-jyothi-karnataka` | Gruha Jyothi Scheme (Karnataka) | Karnataka | Financial Assistance | https://sevasindhugs.karnataka.gov.in/ | VERIFIED |
| 17 | `anna-bhagya-karnataka` | Anna Bhagya Scheme (Karnataka) | Karnataka | Financial Assistance | https://ahara.karnataka.gov.in/ | VERIFIED |
| 18 | `shakti-karnataka` | Shakti Scheme (Karnataka) | Karnataka | Women Empowerment | https://sevasindhu.karnataka.gov.in/ | VERIFIED |
| 19 | `yuva-nidhi-karnataka` | Yuva Nidhi Scheme (Karnataka) | Karnataka | Employment | https://sevasindhugs.karnataka.gov.in/ | VERIFIED |
| 20 | `bhagya-lakshmi-karnataka` | Bhagya Lakshmi Scheme (Karnataka) | Karnataka | Women Empowerment | https://dwcd.karnataka.gov.in/ | VERIFIED |
| 21 | `vidyasiri-karnataka` | Vidyasiri Food & Accommodation Scholarship | Karnataka | Education | https://ssp.postmatric.karnataka.gov.in/ | VERIFIED (1 doc Needs Verification) |
| 22 | `sandhya-suraksha-karnataka` | Sandhya Suraksha Yojana (Karnataka) | Karnataka | Senior Citizens | https://sevasindhu.karnataka.gov.in/ | VERIFIED |
| 23 | `krishi-bhagya-karnataka` | Krishi Bhagya Scheme (Karnataka) | Karnataka | Agriculture | https://raitamitra.karnataka.gov.in/ | VERIFIED (1 doc Needs Verification) |
| 24 | `basava-vasati-karnataka` | Basava Vasati Yojana (Karnataka) | Karnataka | Housing | https://ashraya.karnataka.gov.in/ | PARTIALLY_VERIFIED |
| 25 | `udyogini-karnataka` | Udyogini Women Entrepreneurship Scheme | Karnataka | Women Empowerment | https://kswdc.karnataka.gov.in/ | VERIFIED |

---

## Items Explicitly Marked `NEEDS_VERIFICATION` or `PARTIALLY_VERIFIED`

1. **Vidyasiri Scholarship (`vidyasiri-karnataka`) — Hostel Non-Availability / 5 km Distance Proof (`NEEDS_VERIFICATION`)**:  
   While SSP (`ssp.postmatric.karnataka.gov.in`) confirms the 5 km distance and hostel non-availability criteria, the exact supporting certificate format (hostel denial list vs. residence/TC attestation) is subject to each year's Backward Classes Welfare Department circular.
2. **Krishi Bhagya (`krishi-bhagya-karnataka`) — ₹100 Stamp Paper Undertaking (`NEEDS_VERIFICATION`)**:  
   Required in standard local Raitha Samparka Kendra (RSK) checklists to affirm non-transferability of constructed farm pond/irrigation assets; applicants should confirm current local RSK instructions.
3. **Basava Vasati Yojana (`basava-vasati-karnataka`) — Scheme-level `PARTIALLY_VERIFIED`**:  
   The RGRHCL Ashraya portal (`ashraya.karnataka.gov.in`) and core BPL / no-pucca-house / site ownership rules are verified, while exact annual income cut-offs (traditionally ₹32,000) and unit grant amounts vary across RGRHCL Gram Panchayat notifications.
