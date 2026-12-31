---
title: Batches and serial numbers
group: Retail and tickets
description: Expiry dates and serial numbers of products from ERPNext.
---
This works for products of ERPNext with *Has Batch No* or *Has Serial No*.

## Batches
The batch that expires first is taken. Expired ones are left out. **Batch / S/N** beside the bill picks another one, and scanning a batch number adds that batch.

## Serial numbers
The program asks for the number, or you scan it. Each number has its own line and cannot be sold twice. Batch and serial number are printed on the receipt.

## What you see at the counter
| Situation | What happens |
|---|---|
| one batch is left | it is taken without a question |
| several batches | the one that expires first; you can pick another |
| all batches expired | the product is refused |
| serial number already sold | the number is refused |

The numbers go with the bill to ERPNext, so its stock ledger is right.
