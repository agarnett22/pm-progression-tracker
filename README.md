# PM Progression Tracker

## Run locally

Serve the repository root over HTTP (ES modules and Firebase require HTTP; opening
`index.html` directly as a file will not work), then open <http://127.0.0.1:8000>:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

`index.html` contains the page structure, `styles.css` contains its responsive
styling and themes, and `script.js` contains the assessment logic. Firebase's
modular browser SDK (13.5.1) is imported directly from `gstatic`; there is no
build step or package installation.

## Configure Firebase

The Firebase web-app configuration is in `script.js`. It is public client
configuration, not a server credential. Do not add service-account keys or other
secrets to this repository. Analytics is not initialized.

1. In Firebase Console, enable **Authentication → Sign-in method → Google**.
2. Add the local development hostname (for example `127.0.0.1`) and the deployed
   GitHub Pages hostname (for example `your-account.github.io`) under
   **Authentication → Settings → Authorized domains**.
3. Create or enable **Cloud Firestore** for the configured project.
4. Publish rules that allow only a user to read and write their own progress
   documents. For example:

   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/progress/{progressId} {
         allow read, write: if request.auth != null
                            && request.auth.uid == userId;
       }
     }
   }
   ```

The app reads and writes only
`users/{authenticatedUser.uid}/progress/current`. It stores schema version 1,
answers, evidence, objectives and a server-generated update timestamp. Example
answers cannot be saved. Guest data remains in the existing
`pm-progression-checker-v1` browser local-storage key; account data is not written
there. Saving is always initiated by the user.

## Check and test

Check JavaScript syntax:

```sh
node --input-type=module --check < script.js
```

Run the local server and confirm that the assessment renders and remains usable
while signed out. Exercise assessment checkboxes, evidence, objectives, example
answers, reset and the summary copy as usual.

The following account checks require a manual Google sign-in in a browser with
the Firebase setup above:

- Sign in with Google, verify the displayed account name, then sign out.
- Save a guest assessment, reload or sign back in, and verify it loads from the
  account. Confirm that loading over existing browser data asks before replacing
  the on-screen assessment.
- Verify a missing cloud assessment leaves the browser assessment in place and
  does not upload until **Save to account** is clicked.
- Verify saving example answers is blocked, account edits survive a failed save,
  and signing out restores guest data without showing the account assessment.
- Optionally test with two accounts to confirm one account cannot read another
  account's document under the published Firestore rules.