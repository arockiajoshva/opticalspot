# Optical Spot • Recording review

The supplied 4 min 17 sec video is a camera recording of a desktop optical retail application. It contains no audio. The times below are approximate, based on frames sampled across the recording and a closer inspection of the ending. Camera motion, glare and cropping obscure some small labels. No customer records, staff identities, or original branding were imported.

| Time | On-screen workflow | Optical Spot implementation |
|---|---|---|
| 00:00–00:35 | Customer search, branches, list actions and sidebar entries for stock, transactions and reports | Searchable customers and dedicated inventory, orders, services, invoices and reports screens |
| 00:35–00:55 | Customer profile, mobile, date of birth, address and business tax information | Customer editor with optional address and billing details |
| 00:55–01:12 | Daily wear, occupation, near, intermediate and distance use, history and lifestyle | Expandable lifestyle form with vision-zone ratings and free-text history |
| 01:12–01:25 | Customer overview and prescription history | Profile with prescriptions, visits and sales |
| 01:25–01:50 | Previous glasses, allergies, complaints, clinical tests and old prescription | Clinician-entered history, test findings and previous power grid |
| 01:50–02:15 | Final distance and near values, right and left eye, ADD, PD, consultation slip and sign-off | Saved prescription, printable slip, reviewer details and signature space |
| 02:15–02:45 | Consultant, lead source, visit purpose, category, conversion, then order, direct invoice or service | Visit log, reason field and sale type selection |
| 02:45–03:05 | Prescription verification, GST option, frame type, material, shape, product, quantity and price | Customer-linked sale with prescription selector, item search and inclusive tax options |
| 03:05–03:24 | Lens brand, index, coating, add-ons, fitting dimensions, lab, salesperson and delivery | Separate lens SKU plus technical fields and lab instructions |
| 03:24–03:55 | Order list, lab, quality control, delivery, priced customer copy and technical lab copy | Stage tracking and two print layouts. Lab copy omits prices |
| 03:55–04:17 | Report menu, invoice search and printed invoice with discount and tax split | Date-range report, searchable invoices, payment history, balance and printable invoice |

## Design decisions

The clip primarily demonstrates in-store operations. It shows a commerce heading but no shopping journey. The added storefront supports frame browsing, search, category filtering, a persistent bag and pay-at-pickup checkout. Prescription lens selection stays with staff. Sample inventory and illustrations are fictional.

The recorded invoice shows ₹31,690 minus ₹690, leaving ₹31,000. At an illustrative inclusive rate of 5%, the base rounds to ₹29,523.81 and the tax to ₹1,476.19. The displayed components in the recording appear to round independently. Optical Spot assigns the extra paisa to the second component so the printed amounts add up.

The forms consolidate several screens and use free text for some clinical findings. The software stores observations without interpreting them. Reward points, stock requests, multiple-branch transfers and electronic sign-off are outside this version. The recording does not establish the rules for those features.
