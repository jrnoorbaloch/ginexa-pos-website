---
title: Products
group: Back office
description: Add products, change prices and bring in a list from Excel.
---
![Product table](/img/products.png)

These pages are for your own business. With ERPNext you change products in ERPNext; see [Products from ERPNext](/docs/erpnext-products/).

## A new product
1. **Back office › Products › New product** (F2).
2. Type name, group, price and cost, and scan the barcode.
3. **Save and next** opens the next one.

![Window of a product](/img/product.png)

| Tab | What is there |
|---|---|
| Details | name, group, price, barcode, picture, colour, for sale, active |
| Price & tax | cost, and what is left as profit |
| Stock | count the stock or not, when to warn, opening stock |
| Recipe / deal | the parts of this product |

**Copy** makes a product that is almost the same.

## Change prices quickly
Click a name, price or cost in the table and type. It is saved at once. *Profit* is what is left after the cost; a price below the cost is red.

## Several at once
Tick the products, then **Move to group**, **Change prices** (a percentage, rounded, shown before it is saved), **Make inactive** or **Labels**.

## From Excel
1. **Empty Excel file** saves a file with the right columns.
2. Fill it in.
3. **Import from Excel** reads it.

The columns are Code, Name, Group, Unit, Price, Cost, Barcode, Opening stock, Low stock level, Count stock, For sale and Active. Only the name is really needed. A product whose code or barcode already exists is changed instead of added twice. **Save as Excel** saves the list you have.

## Recipes
**Recipe / deal**: choose the ingredients and their quantity. Every sale takes them from the stock. Switch off *For sale* for products that are only an ingredient.

## Pictures and colours
Both show on the tiles of every counter. A product without a colour gets the colour of its group.

## Groups
Click a group at the left to see only its products. **New group** adds one, **Change group** changes name and colour. Only an empty group can be deleted. *Low stock* and *Out of stock* above the groups are filters.

## For sale, active, count the stock
| Switch | Off means |
|---|---|
| For sale | only an ingredient; not on the sale screen |
| Active | hidden everywhere, but old sales stay |
| Count the stock | a service such as a delivery; never runs out |
