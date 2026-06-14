# 📇 VCF Contact Editor

A premium, privacy-first, client-side web application to open, edit, clean, and export VCF (vCard) contact files directly in your browser.

---

## 🌟 Overview

**VCF Contact Editor** is a lightweight, responsive, and secure web application designed to help you clean up your contact lists. Whether you want to remove duplicate entries, filter out contacts without phone numbers, or split large contact files, this tool provides a visual interface to manage your `.vcf` cards without compromising your privacy.

> [!IMPORTANT]
> **Privacy-First Design**: Everything runs entirely client-side in your browser. Your contact files, names, phone numbers, and emails never leave your machine and are never uploaded to any server.

---

## 🚀 Key Features

* **Zero-Setup Local App**: Runs out of the box with static files—no database, no backend, and no complicated installation required.
* **Modern Glassmorphic UI**: Built with custom HSL-tailored variables, ambient animated background orbs, sleek dark mode aesthetics, and micro-interactions.
* **Drag-and-Drop Uploader**: Easily drop `.vcf` or `text/vcard` files to load contacts instantly.
* **Fast Parser**: Correctly extracts and resolves formatted names (`FN`), structured names (`N`), organizations (`ORG`), multiple telephone numbers (`TEL`), and emails (`EMAIL`).
* **Real-time Filter & Search**: Instantly search contacts by name, organization, phone number, or email.
* **Safe Deletion & Undo**: Mark contacts for removal without losing them immediately. Restore any contact with a single click before exporting.
* **Bulk Management**: Checkbox multi-select allows you to remove dozens of contacts simultaneously.
* **Seamless Export**: Compile your updated contact list and download a standardized `.vcf` file matching your original file structure.

---

## 🛠️ Technology Stack

* **Structure**: [HTML5](https://developer.mozilla.org/en-US/docs/Web/HTML) (Semantic elements, responsive viewport setup)
* **Styling**: [CSS3 Custom Properties / Variables](https://developer.mozilla.org/en-US/docs/Web/CSS) (Vanilla CSS, CSS Grid, Flexbox, Keyframe Animations, Glassmorphic effects using `backdrop-filter`)
* **Logic**: [Vanilla ES6+ JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) (FileReader API, Blob API, custom Event Listeners, State sets for tracking selections)
* **Typography**: [Inter Font Family](https://fonts.google.com/specimen/Inter) via Google Fonts

---

## 📂 Project Structure

```bash
vcf-editor/
├── index.html   # Application entry point, layout structure, and modals
├── style.css    # Colors, layout grid, dark-mode styling, and orbs animations
├── app.js       # VCF parsing, rendering logic, search/filtering, and file exporter
└── README.md    # Project documentation
```

---

## 💻 How to Use

### 1. Launch the Application
No build step is required. Simply open `index.html` in any modern web browser:
```bash
# Double click the index.html file, or run a local server:
npx serve .
# Or using Python:
python3 -m http.server 8000
```
Then navigate to `http://localhost:8000`.

### 2. Import a VCF File
Drag and drop your `.vcf` contact file onto the drop zone, or click **Choose File** to browse your local filesystem.

### 3. Edit and Filter
* Use the **Search bar** to find contacts instantly.
* Click individual contact cards or check their select boxes to highlight them.
* Click the trash icon 🗑️ on any card to exclude it from the final export.
* Click **Select all visible** to perform bulk removal of filtered results.

### 4. Restore Contacts
If you accidentally remove a contact, it remains visible in a semi-transparent state. Click the **↩ Restore** button to bring it back.

### 5. Export Updated VCF
Click the **Export VCF** button in the toolbar, preview the summary in the confirmation modal, and click **Download** to save your cleaned contact list as `<original_filename>_edited.vcf`.

---

## 📝 VCF Parsing Details

The app supports parsing standard vCard attributes:
* `FN` or `N` field combination to reconstruct contact names.
* Multi-line parsing to extract multiple phone numbers (`TEL`) and emails (`EMAIL`).
* Organization (`ORG`) data retrieval.
* Preserves the raw vCard record blocks (retaining custom fields, notes, and addresses) for the exported file, ensuring compatibility when importing back to Android, iOS, or macOS.

---

## 📄 License

This project is open-source and free to use under the MIT License.
