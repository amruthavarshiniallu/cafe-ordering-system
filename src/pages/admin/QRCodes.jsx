import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Printer } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function QRCodes() {
  const tables = [1, 2, 3, 4, 5];
  // Determine the base URL for the QR codes
  const baseUrl = window.location.origin;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (tableNum) => {
    const svg = document.getElementById(`qr-table-${tableNum}`);
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `Table_${tableNum}_QR.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Table QR Codes</h1>
          <p className="text-zinc-400 mt-1">Print or download QR codes for customer ordering.</p>
        </div>
        <Button onClick={handlePrint} variant="secondary" className="print:hidden">
          <Printer size={18} className="mr-2" />
          Print All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-2 print:gap-8">
        {tables.map(table => (
          <div key={table} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col items-center text-center print:border-zinc-300 print:bg-white print:text-black">
            <h3 className="text-2xl font-bold text-white mb-6 print:text-black">Table {table}</h3>
            
            <div className="bg-white p-4 rounded-2xl shadow-xl mb-8">
              <QRCodeSVG 
                id={`qr-table-${table}`}
                value={`${baseUrl}/?table=${table}`} 
                size={200}
                bgColor={"#ffffff"}
                fgColor={"#000000"}
                level={"H"}
                includeMargin={false}
              />
            </div>
            
            <p className="text-sm text-zinc-400 mb-6 print:text-zinc-600">
              Scan to view menu and order
            </p>

            <Button 
              onClick={() => handleDownload(table)} 
              variant="secondary" 
              className="w-full print:hidden"
            >
              <Download size={18} className="mr-2" />
              Download PNG
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
