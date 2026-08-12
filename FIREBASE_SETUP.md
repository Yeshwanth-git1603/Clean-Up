# Firebase Setup Guide

This application now supports Google Firebase Cloud Storage for storing work pictures. Follow these steps to configure Firebase.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Enable Google Analytics (optional)
4. Create the project

## Step 2: Set Up Cloud Storage

1. In Firebase Console, go to **Build** → **Storage**
2. Click **Create bucket**
3. Accept the default location and security rules for now
4. Click **Create**

## Step 3: Update Security Rules

1. In the Storage section, click on the **Rules** tab
2. Replace the default rules with:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /work-pictures/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

> **Note**: The above rules require authentication. If you want public uploads without authentication, use:
> ```
> allow read, write: if true;
> ```

## Step 4: Get Firebase Configuration

1. In Firebase Console, click the **Settings** icon (⚙️) → **Project settings**
2. Scroll down to find your Firebase configuration
3. Copy the entire configuration object

Your config will look like this:
```javascript
{
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
}
```

## Step 5: Initialize Firebase in the App

Once you have your Firebase config, you have two options:

### Option A: Configure via Browser Console (Development)

1. Open the app in your browser
2. Open the developer console (F12 or right-click → Inspect)
3. Paste this command with your config:

```javascript
initializeFirebase({
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
})
```

4. Press Enter
5. You should see "Firebase initialized successfully" in the console

### Option B: Create a config.js File (Production)

1. Create a new file named `firebase-config.js` in the same directory as `index.html`:

```javascript
// firebase-config.js
document.addEventListener('DOMContentLoaded', () => {
  initializeFirebase({
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123def456"
  });
});
```

2. Add this line to your `index.html` after the `script` tags:

```html
<script src="firebase-config.js"></script>
```

## Features

### Photo Storage Section
- **Local Storage**: Photos are automatically saved to your browser's local storage
- **Cloud Upload**: Click the "Upload to Cloud" button to upload photos to Firebase Cloud Storage
- **Cloud Status**: Photos show "📤 Uploaded to Cloud" badge when stored in Firebase

### Storage Status
- The **Storage** indicator in the form shows:
  - "Local" = Only using browser storage
  - "Cloud Ready" = Firebase is configured and ready to use

## Testing

1. Open the app in your browser
2. Navigate to the "Work pictures" section
3. Select an image
4. Click "Save Work Picture" to save locally
5. If Firebase is configured, click "Upload to Cloud" to upload to Firebase
6. Check your Firebase Console → Storage to see the uploaded images

## Troubleshooting

### Firebase button is disabled
- Firebase hasn't been initialized
- Make sure you've run `initializeFirebase()` with a valid config

### Upload fails
- Check browser console for error messages (F12 → Console)
- Verify your Firebase storage bucket exists
- Check security rules allow uploads from your domain
- Ensure the image file size is within your storage limits

### Images not persisting
- Local images are stored in browser local storage (limited to ~10MB per browser)
- Use Firebase Cloud Storage for unlimited storage

## Security Best Practices

1. **Never commit your API key** to version control
2. **Use environment variables** for production
3. **Set up proper authentication** for real applications
4. **Restrict storage rules** to authenticated users only
5. **Monitor your storage costs** in Firebase Console

## Costs

Firebase Cloud Storage is free up to 5 GB/month. Check [Firebase Pricing](https://firebase.google.com/pricing) for details.
