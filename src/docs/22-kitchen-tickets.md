---
title: Kitchen tickets
group: Restaurant
description: Print each order in the right kitchen.
---
## Make the kitchens
1. **Settings › Printers › Kitchens › Add kitchen**: give it a name, for example *Grill*.
2. Tick the products it prepares. Search and *Tick all shown* make it quick. A product can be in more than one kitchen.
3. Under **Printers** add a KOT printer and choose the kitchen.

![Printers and kitchens](/img/printers.png)

A KOT printer without a kitchen prints everything. A red note tells you which products would not be printed anywhere.

## When it prints
When you save the order (F9), press **Rounds** on the payment screen, or take the payment. Only new lines are sent, as the next round. **Repeat Round** adds the products of the last round again.

> Products are given to kitchens in Ginexa POS, also when you use ERPNext.

## What is on a ticket
Kitchen, number of the order, round, table or takeaway, guests, time, name of the cashier, and the products with add-ons and notes. You can change it; see [Change the receipt](/docs/templates/).

## Nothing prints in the kitchen
- Is the KOT printer switched on in the list?
- Does the product belong to a kitchen? The red note on the page lists the ones that do not.
- Was the line sent before? Only new lines are printed.
- Is this PC set to Restaurant in **Settings › Business**?

> The paper and the screen can be used together. See [Kitchen screen](/docs/kitchen-screen/).
