# Sharing Wormiculture between devices

Works like Steep It Together: GitHub keeps the save, and you paste a token into each device, once. The same token works on all of them.
The save lives in its own **private** repository, `pageling-data`, so your books aren't public.

1. **Make the repository:** https://github.com/new, name it `pageling-data`, choose **Private**, press **Create repository**.
2. **Make one token:** https://github.com/settings/personal-access-tokens/new
   - Name: `pageling`. Expiration: your choice; when it runs out, make a new one and paste it into each device.
   - Repository access: **Only select repositories**, then `pageling-data`.
   - Permissions: add **Contents** and set it to **Read and write**.
   - Press **Generate token** and copy it into your password manager, so you can paste it on
     other devices. GitHub only shows it once.
3. **Laptop first:** open the new room with the same shortcut you normally use, check your books are there, tap **Sync**, press **Save a backup**,
   then paste the token and press **Connect**.
4. **Then your phone, tablet or anything else:** open the website, tap **Sync** and paste the same token. On an iPhone or iPad, add
   Wormiculture to the home screen first and connect inside that, because it keeps its own data.

## Good to know
- On a borrowed or shared device, press **Disconnect** when you're done. That removes the token but leaves a copy of your
  books in that browser, so use a private window there.
- If you lose a device, delete the token on GitHub and make a new one for the others. (If you'd rather not redo them
  all, you can give each device its own token, but you don't have to.)
- Without a connection, an open Wormiculture keeps working and syncs later. Opening the website does need a connection.
- If you read on both devices, the pages are added together. If you change the same detail (such as a title) on
  both before they sync, one of the two versions is kept.
- Every save is a commit in `pageling-data`, so older versions can be recovered from its history.
- Only the new room (`room.html`) syncs. Changes made in the classic look sync the next time the new room is open.
