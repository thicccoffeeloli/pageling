# Sharing Pageling between devices

Works like Steep It Together: GitHub keeps the save, and each device needs a token, once.
The save lives in its own **private** repository, `pageling-data`, so your books aren't public.

1. **Make the repository:** https://github.com/new, name it `pageling-data`, choose **Private**, press **Create repository**.
2. **Make a token** on the device you're connecting: https://github.com/settings/personal-access-tokens/new
   - Name: `pageling laptop` or `pageling phone`. Expiration: your choice; when it runs out, make a new one.
   - Repository access: **Only select repositories**, then `pageling-data`.
   - Permissions: add **Contents** and set it to **Read and write**.
   - Press **Generate token** and copy it. Don't share it or put it in any file.
3. **Laptop first**, in the browser that has your books: open the new room, tap **Sync**, press **Save a backup**,
   then paste the token and press **Connect**.
4. **Then the phone:** open the website, tap **Sync** and connect with the phone's own token. On an iPhone, add
   Pageling to the home screen first and connect inside that, because it keeps its own data.

## Good to know
- Without a connection, an open Pageling keeps working and syncs later. Opening the website does need a connection.
- If you read on both devices, the pages are added together. If you change the same detail (such as a title) on
  both before they sync, one of the two versions is kept.
- Every save is a commit in `pageling-data`, so older versions can be recovered from its history.
- Only the new room (`room.html`) syncs. Changes made in the classic look sync the next time the new room is open.
