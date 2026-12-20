// Neues Schlüsselpaar für Web-Push erzeugen: npm run push:keys. Die Ausgabe in .env.production eintragen und geheim halten.
import { generateVAPIDKeys } from "web-push";

const { publicKey, privateKey } = generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY=${publicKey}\nVAPID_PRIVATE_KEY=${privateKey}\nVAPID_SUBJECT=mailto:andreas@tonn-versicherung.de`);
