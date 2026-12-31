---
title: Products from ERPNext
group: ERPNext
description: Your own groups at the counter, and hiding products you do not sell there.
---
Name, price, barcode and tax are changed in ERPNext and come with the next sync. Two things you can do on the PC without changing ERPNext:

## Own groups
**Settings › Products › POS groups**: make groups in your own order and put products in. *Copy ERPNext groups* is a quick start. Switch on **Use POS groups on the sale screen**.

## Hide products
Untick *Active* on a product, or choose several and press **Make inactive**. It has no tile, is not found by the search, and its barcode is refused. **Make active** brings it back.

## A product is missing at the counter
1. Is it *Disabled* in ERPNext, or not marked as a sales item?
2. Does it have a price in the price list of the POS Profile?
3. Is its item group allowed in the POS Profile?
4. Is it inactive on this PC? Look with *Inactive only*.
5. Press **Sync Product**.
