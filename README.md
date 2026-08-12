# Room Work Logger

A simple interactive web app for recording room tasks like cleaning, washing, or organizing.

Features:
- Upload or capture a photo of the completed task
- Enter your name and activity description
- Save photos separately in a dedicated "Work pictures" gallery
- Automatically records the current date/time
- Uses browser geolocation to capture location coordinates
- Saves entries locally in your browser

## How to use

1. Open `index.html` in your browser.
2. Fill in your name and activity.
3. Upload or take a photo.
4. Save the task to see it appear in the activity list.

## Run locally

You can open `index.html` directly or serve the folder with a local HTTP server:

```bash
cd /Users/yeshwanthk/Cleanup
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
