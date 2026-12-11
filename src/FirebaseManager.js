import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

let app = null;
let db = null;

export const initFirebase = (configStr) => {
  try {
    const config = JSON.parse(configStr);
    if (!config.apiKey || !config.projectId) {
      throw new Error("Invalid config: Missing apiKey or projectId");
    }
    app = initializeApp(config);
    db = getFirestore(app);
    return true;
  } catch (error) {
    console.error("Firebase init failed:", error);
    return false;
  }
};

export const isFirebaseConfigured = () => {
  return app !== null && db !== null;
};

export const saveToCloud = async (resumeId, data) => {
  if (!db) throw new Error("Firebase not initialized");
  try {
    const docRef = doc(db, "resumes", resumeId);
    await setDoc(docRef, { data, updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (e) {
    console.error("Error saving document: ", e);
    throw e;
  }
};

export const loadFromCloud = async (resumeId) => {
  if (!db) throw new Error("Firebase not initialized");
  try {
    const docRef = doc(db, "resumes", resumeId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data().data;
    } else {
      return null;
    }
  } catch (e) {
    console.error("Error loading document: ", e);
    throw e;
  }
};
