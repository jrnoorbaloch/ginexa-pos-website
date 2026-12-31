---
title: Connect ERPNext
group: ERPNext
description: Install our app on your ERPNext v15 and connect the counters.
---
## 1. Install the app on the server
Make a backup of your site first. Then on your bench:

```
cd ~/frappe-bench
bench get-app https://github.com/jrnoorbaloch/ginexa_pos
bench --site your.site install-app ginexa_pos
bench --site your.site migrate
```

## 2. Prepare ERPNext
- **POS Profile**: warehouse, price list, payment methods (one of type cash as default), write-off account and cost center, and a tax template if you charge tax. Item groups in the profile limit which products the counter gets.
- **Stock Settings › Allow Negative Stock**: recommended. A counter without connection cannot know the stock of now, and ERPNext would refuse the sale.

## 3. Connect the counter
1. Start Ginexa POS, type the admin password and choose ERPNext.
2. Type the address of your site and log in with an ERPNext user. The password is used only for this step and is not saved.
3. Choose the POS Profile.

The PC is registered as a **POS Device** with its own access and downloads products, prices and customers.

## Stop a PC
Open **POS Device** in ERPNext and untick *Enabled*.

## Update the app
Do this when no counter is selling:

```
cd ~/frappe-bench/apps/ginexa_pos && git pull
cd ~/frappe-bench
bench --site your.site backup
bench --site your.site migrate
bench restart
```

## What you see in ERPNext
| Ginexa POS | ERPNext |
|---|---|
| Counter Open | POS Opening Entry |
| Sale | POS Invoice |
| Refund | POS Invoice (return) |
| Receive money for a credit sale | Payment Entry |
| Close register | POS Closing Entry |

## It does not connect
- Open the address in the browser of the counter. If that does not work, it is the network or the address.
- *Not found* usually means that the app is not installed on this site.
- The user needs the role System Manager, Accounts Manager or Sales Manager for this one step.
- No POS Profile to choose? Make one in ERPNext first, and switch it on.

## Use another user or profile
**Settings › ERPNext › Change ERPNext user**. Another server or POS Profile is only possible when every sale has arrived and the day is closed.
