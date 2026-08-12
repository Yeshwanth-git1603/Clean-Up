const STORAGE_KEY = 'roomWorkLoggerEntries';
const PICTURE_STORAGE_KEY = 'roomWorkLoggerPictures';
const FIREBASE_CONFIG_KEY = 'firebaseConfig';

const form = document.getElementById('task-form');
const nameInput = document.getElementById('user-name');
const activityInput = document.getElementById('activity');
const photoInput = document.getElementById('photo-input');
const previewPanel = document.getElementById('preview-panel');
const previewImage = document.getElementById('photo-preview');
const currentTimeLabel = document.getElementById('current-time');
const locationText = document.getElementById('location-text');
const storageStatusLabel = document.getElementById('storage-status');
const recordsList = document.getElementById('records-list');
const galleryList = document.getElementById('gallery-list');
const pictureInput = document.getElementById('work-picture-input');
const picturePreviewPanel = document.getElementById('picture-preview-panel');
const picturePreviewImage = document.getElementById('work-picture-preview');
const savePictureButton = document.getElementById('save-picture-button');
const uploadFirebaseButton = document.getElementById('upload-firebase-button');
const tabTasksBtn = document.getElementById('tab-tasks');
const tabPicturesBtn = document.getElementById('tab-pictures');
const tasksContainer = document.getElementById('tasks-container');
const picturesContainer = document.getElementById('pictures-container');

let currentLocation = null;
let firebaseApp = null;
let firebaseStorage = null;
let firebaseConfig = null;
let currentPictureFile = null;

// Firebase initialization function
function initializeFirebase(config) {
  try {
    firebaseConfig = config;
    firebaseApp = firebase.initializeApp(config);
    firebaseStorage = firebase.storage();
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
    updateStorageStatus('Cloud Ready');
    console.log('Firebase initialized successfully');
    return true;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    updateStorageStatus('Local');
    return false;
  }
}

// Check if Firebase config exists on load
function loadFirebaseConfig() {
  try {
    const stored = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (stored) {
      const config = JSON.parse(stored);
      initializeFirebase(config);
    }
  } catch (error) {
    console.error('Failed to load Firebase config:', error);
  }
}

function updateStorageStatus(status) {
  if (storageStatusLabel) {
    storageStatusLabel.textContent = status;
  }
}

// Tab switching functionality
function switchTab(tabName) {
  if (tabName === 'tasks') {
    tasksContainer.classList.add('active');
    picturesContainer.classList.remove('active');
    tabTasksBtn.classList.add('active');
    tabPicturesBtn.classList.remove('active');
  } else if (tabName === 'pictures') {
    tasksContainer.classList.remove('active');
    picturesContainer.classList.add('active');
    tabTasksBtn.classList.remove('active');
    tabPicturesBtn.classList.add('active');
  }
}

tabTasksBtn.addEventListener('click', () => switchTab('tasks'));
tabPicturesBtn.addEventListener('click', () => switchTab('pictures'));

function formatDate(date) {
  return new Intl.DateTimeFormat(navigator.language, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

function updateCurrentTime() {
  currentTimeLabel.textContent = formatDate(new Date());
}

function showPreview(imageUrl) {
  previewImage.src = imageUrl;
  previewPanel.classList.remove('hidden');
}

function hidePreview() {
  previewImage.src = '';
  previewPanel.classList.add('hidden');
}

function loadEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load entries', error);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadWorkPictures() {
  try {
    const stored = localStorage.getItem(PICTURE_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load work pictures', error);
    return [];
  }
}

function saveWorkPictures(pictures) {
  localStorage.setItem(PICTURE_STORAGE_KEY, JSON.stringify(pictures));
}

function showPicturePreview(imageUrl) {
  picturePreviewImage.src = imageUrl;
  picturePreviewPanel.classList.remove('hidden');
}

function hidePicturePreview() {
  picturePreviewImage.src = '';
  picturePreviewPanel.classList.add('hidden');
}

async function uploadToFirebase(file, pictureId) {
  if (!firebaseStorage || !firebaseConfig) {
    console.warn('Firebase not configured');
    return null;
  }

  try {
    const timestamp = Date.now();
    const fileName = `work-pictures/${timestamp}-${pictureId}.jpg`;
    const storageRef = firebaseStorage.ref(fileName);
    
    const snapshot = await storageRef.put(file);
    const downloadUrl = await snapshot.ref.getDownloadURL();
    
    console.log('Picture uploaded to Firebase:', downloadUrl);
    return downloadUrl;
  } catch (error) {
    console.error('Firebase upload error:', error);
    return null;
  }
}

function renderPictures() {
  const pictures = loadWorkPictures();
  galleryList.innerHTML = '';
  if (!pictures.length) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'no-records';
    emptyMessage.textContent = 'No work pictures saved yet. Upload one to build your gallery.';
    galleryList.appendChild(emptyMessage);
    return;
  }

  pictures.slice().reverse().forEach((item, reverseIndex) => {
    const card = document.createElement('article');
    card.className = 'record-card';

    const image = document.createElement('img');
    image.src = item.photo;
    image.alt = `Work picture saved at ${formatDate(new Date(item.timestamp))}`;
    card.appendChild(image);

    const body = document.createElement('div');
    body.className = 'record-body';

    const title = document.createElement('h3');
    title.className = 'record-title';
    if (item.fromTask) {
      title.textContent = `${item.fromTask.name} - ${item.fromTask.activity}`;
    } else {
      title.textContent = `Work picture ${formatDate(new Date(item.timestamp))}`;
    }
    body.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'record-meta';
    const timeLabel = document.createElement('div');
    timeLabel.innerHTML = `<strong>Time:</strong> ${formatDate(new Date(item.timestamp))}`;
    const locationLabel = document.createElement('div');
    locationLabel.innerHTML = `<strong>Location:</strong> ${item.location || 'Unavailable'}`;
    meta.appendChild(timeLabel);
    meta.appendChild(locationLabel);

    // Show cloud status if picture is uploaded to Firebase
    if (item.firebaseUrl) {
      const cloudLabel = document.createElement('div');
      cloudLabel.innerHTML = '<strong>📤 Uploaded to Cloud</strong>';
      meta.appendChild(cloudLabel);
    }

    // Show if this came from a task
    if (item.fromTask) {
      const sourceLabel = document.createElement('div');
      sourceLabel.innerHTML = '<strong>📋 From Task</strong>';
      meta.appendChild(sourceLabel);
    }

    body.appendChild(meta);

    // Add delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-button';
    deleteBtn.innerHTML = '🗑️ Delete';
    deleteBtn.type = 'button';
    deleteBtn.addEventListener('click', () => {
      // Calculate actual index (reverse of reverse index)
      const actualIndex = pictures.length - 1 - reverseIndex;
      if (confirm('Are you sure you want to delete this picture?')) {
        pictures.splice(actualIndex, 1);
        saveWorkPictures(pictures);
        renderPictures();
      }
    });
    body.appendChild(deleteBtn);

    card.appendChild(body);
    galleryList.appendChild(card);
  });
}

function renderEntries() {
  const entries = loadEntries();
  recordsList.innerHTML = '';
  if (!entries.length) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'no-records';
    emptyMessage.textContent = 'No room tasks recorded yet. Add your first photo and task above!';
    recordsList.appendChild(emptyMessage);
    return;
  }

  entries.slice().reverse().forEach((entry, reverseIndex) => {
    const card = document.createElement('article');
    card.className = 'record-card';

    const image = document.createElement('img');
    image.src = entry.photo;
    image.alt = `Photo of ${entry.activity} by ${entry.name}`;
    card.appendChild(image);

    const body = document.createElement('div');
    body.className = 'record-body';

    const title = document.createElement('h3');
    title.className = 'record-title';
    title.textContent = `${entry.name} - ${entry.activity}`;
    body.appendChild(title);

    const description = document.createElement('p');
    description.className = 'record-description';
    description.textContent = `Saved on ${formatDate(new Date(entry.timestamp))}.`;
    body.appendChild(description);

    const meta = document.createElement('div');
    meta.className = 'record-meta';
    const timeLabel = document.createElement('div');
    timeLabel.innerHTML = `<strong>Time:</strong> ${formatDate(new Date(entry.timestamp))}`;
    const locationLabel = document.createElement('div');
    locationLabel.innerHTML = `<strong>Location:</strong> ${entry.location || 'Unavailable'}`;
    meta.appendChild(timeLabel);
    meta.appendChild(locationLabel);

    // Show cloud status if entry is uploaded to Firebase
    if (entry.firebaseUrl) {
      const cloudLabel = document.createElement('div');
      cloudLabel.innerHTML = '<strong>📤 Uploaded to Cloud</strong>';
      meta.appendChild(cloudLabel);
    }

    body.appendChild(meta);

    // Add delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-button';
    deleteBtn.innerHTML = '🗑️ Delete';
    deleteBtn.type = 'button';
    deleteBtn.addEventListener('click', () => {
      // Calculate actual index (reverse of reverse index)
      const actualIndex = entries.length - 1 - reverseIndex;
      if (confirm('Are you sure you want to delete this task?')) {
        entries.splice(actualIndex, 1);
        saveEntries(entries);
        renderEntries();
      }
    });
    body.appendChild(deleteBtn);

    card.appendChild(body);
    recordsList.appendChild(card);
  });
}

function requestLocation() {
  if (!navigator.geolocation) {
    locationText.textContent = 'Geolocation not supported';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      currentLocation = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      locationText.textContent = currentLocation;
    },
    (error) => {
      currentLocation = null;
      locationText.textContent = 'Location unavailable';
      console.warn('Unable to get location:', error.message);
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000
    }
  );
}

photoInput.addEventListener('change', () => {
  const file = photoInput.files && photoInput.files[0];
  if (!file) {
    hidePreview();
    return;
  }

  if (!file.type.startsWith('image/')) {
    hidePreview();
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    showPreview(reader.result);
  };
  reader.readAsDataURL(file);
});

pictureInput.addEventListener('change', () => {
  const file = pictureInput.files && pictureInput.files[0];
  if (!file) {
    hidePicturePreview();
    currentPictureFile = null;
    uploadFirebaseButton.disabled = true;
    return;
  }

  if (!file.type.startsWith('image/')) {
    hidePicturePreview();
    currentPictureFile = null;
    uploadFirebaseButton.disabled = true;
    return;
  }

  currentPictureFile = file;
  uploadFirebaseButton.disabled = !firebaseStorage;

  const reader = new FileReader();
  reader.onload = () => {
    showPicturePreview(reader.result);
  };
  reader.readAsDataURL(file);
});

// Upload to Firebase button
uploadFirebaseButton.addEventListener('click', async () => {
  if (!currentPictureFile || !firebaseStorage) {
    alert('Firebase is not configured or no picture selected');
    return;
  }

  uploadFirebaseButton.disabled = true;
  uploadFirebaseButton.textContent = 'Uploading...';

  try {
    const firebaseUrl = await uploadToFirebase(currentPictureFile, crypto.randomUUID());
    
    if (firebaseUrl) {
      const pictures = loadWorkPictures();
      const lastPicture = pictures[pictures.length - 1];
      if (lastPicture) {
        lastPicture.firebaseUrl = firebaseUrl;
        saveWorkPictures(pictures);
        renderPictures();
        alert('Picture uploaded to Firebase Cloud Storage!');
      }
    } else {
      alert('Failed to upload picture to Firebase');
    }
  } catch (error) {
    console.error('Upload error:', error);
    alert('Error uploading picture to Firebase');
  } finally {
    uploadFirebaseButton.disabled = !firebaseStorage;
    uploadFirebaseButton.textContent = 'Upload to Cloud';
  }
});

savePictureButton.addEventListener('click', () => {
  const file = pictureInput.files && pictureInput.files[0];
  if (!file || !file.type.startsWith('image/')) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const photoData = reader.result;
    const pictureItem = {
      id: crypto.randomUUID(),
      photo: photoData,
      timestamp: Date.now(),
      location: currentLocation || 'Not available'
    };

    const pictures = loadWorkPictures();
    pictures.push(pictureItem);
    saveWorkPictures(pictures);
    renderPictures();
    pictureInput.value = '';
    currentPictureFile = null;
    hidePicturePreview();
    uploadFirebaseButton.disabled = true;
  };
  reader.readAsDataURL(file);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const activity = activityInput.value.trim();
  const file = photoInput.files && photoInput.files[0];

  if (!name || !activity || !file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const photoData = reader.result;
    const entry = {
      id: crypto.randomUUID(),
      name,
      activity,
      photo: photoData,
      timestamp: Date.now(),
      location: currentLocation || 'Not available'
    };

    const entries = loadEntries();
    entries.push(entry);
    saveEntries(entries);
    renderEntries();

    // Also add to work pictures gallery
    const pictureItem = {
      id: crypto.randomUUID(),
      photo: photoData,
      timestamp: Date.now(),
      location: currentLocation || 'Not available',
      fromTask: {
        name,
        activity
      }
    };
    const pictures = loadWorkPictures();
    pictures.push(pictureItem);
    saveWorkPictures(pictures);
    renderPictures();

    form.reset();
    photoInput.value = '';
    hidePreview();
    updateCurrentTime();
  };
  reader.readAsDataURL(file);
});

window.addEventListener('load', () => {
  updateCurrentTime();
  renderEntries();
  renderPictures();
  requestLocation();
  loadFirebaseConfig();
  setInterval(updateCurrentTime, 1000 * 30);
});

// Expose Firebase initialization function globally for configuration
window.initializeFirebase = initializeFirebase;
