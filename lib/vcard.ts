/** Downloads a contact card so the owner can save Payad's numbers. */
export function downloadVcard(name: string, phone: string) {
  const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL;TYPE=CELL:${phone.replace(/\s/g, "")}\nEND:VCARD\n`;
  const url = URL.createObjectURL(new Blob([vcf], { type: "text/vcard" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.replace(/\s/g, "-")}.vcf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
