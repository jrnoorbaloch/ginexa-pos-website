---
title: Backups
group: Settings
description: Save your data by itself, and bring it back.
---
## Automatic
**Settings › Database**: save a copy when the program starts, when it closes, or every few hours. Choose a second folder on a USB disk or in a cloud folder; a backup on the same disk does not help when the disk breaks. Old copies can be deleted after some days.

![Automatic backups](/img/backup.png)

The server PC also keeps the last 30 daily backups in `C:\ProgramData\GinexaPOS\server\backups`.

## By hand
**Back office › Licence & backup**: **Backup now**, or **Save a copy to…**.

## Bring a backup back
**Back office › Licence & backup › Restore a backup…** on the single PC or the server PC. Counters download everything again.

> Bringing back a backup replaces what is there. Make a new backup first.

## Is my backup good?
Once a month look into the folder: is there a file of yesterday, and is it bigger than nothing? Bring it back on another PC once, before you need it.

## A new PC
1. Copy the newest backup to a USB disk.
2. Install Ginexa POS on the new PC in the same way as before.
3. Restore the backup there.
4. Send us the new code of the PC for the [licence](/docs/licence/).
