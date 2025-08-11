const express = require("express");
const fileUpload = require("express-fileupload");
const pdfParse = require("pdf-parse");

const app = express();
app.use(fileUpload());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.send(`
    <h2>Upload Your Utility Bill</h2>
    <form action="/upload" method="POST" enctype="multipart/form-data">
      <input type="file" name="bill" accept=".pdf" required />
      <button type="submit">Upload & Audit</button>
    </form>
  `);
});

app.post("/upload", async (req, res) => {
  if (!req.files || !req.files.bill) {
    return res.status(400).send("No file uploaded.");
  }
  try {
    const pdfData = await pdfParse(req.files.bill.data);
    const text = pdfData.text;

    // Basic keyword-based audit extraction
    const usageMatch = text.match(/(\d[\d,]*\s?kWh)/i);
    const rateMatch = text.match(/\$?(\d+\.\d+)\s?\/?\s?kWh/i);
    const totalMatch = text.match(/\$[\d,]+\.\d{2}/);

    let audit = `
      <h3>Bill Audit Results</h3>
      <p><b>Detected Usage:</b> ${usageMatch ? usageMatch[1] : "Not found"}</p>
      <p><b>Detected Rate:</b> ${rateMatch ? `$${rateMatch[1]} per kWh` : "Not found"}</p>
      <p><b>Total Bill Amount:</b> ${totalMatch ? totalMatch[0] : "Not found"}</p>
    `;

    res.send(audit);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error reading the bill PDF.");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
