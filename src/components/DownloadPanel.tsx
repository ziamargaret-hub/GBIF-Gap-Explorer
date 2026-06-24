import React, { useState } from "react";
import { Download, FileDown, FileSpreadsheet, Loader2, Check } from "lucide-react";
import { AnalysisResponse } from "../types";
import { jsPDF } from "jspdf";
import { Language, translations } from "../lib/i18n";

interface DownloadPanelProps {
  analysisData: AnalysisResponse;
  lat: number;
  lon: number;
  radius: number;
  lang: Language;
}

export default function DownloadPanel({ analysisData, lat, lon, radius, lang }: DownloadPanelProps) {
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [isCsvSuccess, setIsCsvSuccess] = useState(false);
  const [isPdfSuccess, setIsPdfSuccess] = useState(false);

  const t = translations[lang] || translations.id;

  // 1. Generate Complete PDF Report
  const handleDownloadPDF = () => {
    setIsPdfLoading(true);
    setIsPdfSuccess(false);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      let y = 20;
      const margin = 20;
      const pageWidth = 210;
      const pageHeight = 297;

      const checkPageBreak = (needed: number) => {
        if (y + needed > pageHeight - margin) {
          doc.addPage();
          drawHeaderFooter(doc);
          y = 25; // Reset y coordinate on new page
        }
      };

      const drawHeaderFooter = (pdfDoc: jsPDF) => {
        // Subtle top border line
        pdfDoc.setFillColor(37, 99, 235); // Blue-600
        pdfDoc.rect(margin, 12, pageWidth - (margin * 2), 1.5, "F");

        // Footer
        pdfDoc.setFont("Helvetica", "normal");
        pdfDoc.setFontSize(8);
        pdfDoc.setTextColor(148, 163, 184); // Slate-400
        const pageLabel = lang === "en" ? "GBIF Gap Explorer Gap Analysis Report - Page " : "Laporan Analisis Kesenjangan GBIF Gap Explorer - Halaman ";
        const sourceLabel = lang === "en" ? "Automatically downloaded via Public GBIF API." : "Diunduh secara otomatis via API GBIF Publik.";
        
        pdfDoc.text(pageLabel + pdfDoc.getNumberOfPages(), margin, pageHeight - 12);
        pdfDoc.text(sourceLabel, pageWidth - margin - (lang === "en" ? 62 : 65), pageHeight - 12);
      };

      // Set initial page header
      drawHeaderFooter(doc);

      // Main Title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42); // Slate-900
      const mainTitle = lang === "en" ? "BIODIVERSITY DATA GAP ANALYSIS REPORT" : "LAPORAN ANALISIS KESENJANGAN DATA";
      doc.text(mainTitle, margin, y + 5);
      y += 12;

      doc.setFontSize(10);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(100, 116, 139); // Slate-500
      const now = new Date();
      const timeFmt = lang === "en" 
        ? "Download Time: " + now.toLocaleString("en-US") + " (Local Time)" 
        : "Waktu Pengunduhan: " + now.toLocaleString("id-ID") + " (WIB/Lokal)";
      doc.text(timeFmt, margin, y);
      y += 8;

      // Metadata section Box
      checkPageBreak(35);
      doc.setFillColor(248, 250, 252); // Slate-50
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.rect(margin, y, pageWidth - (margin * 2), 26, "FD");

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105); // Slate-600
      const metaTitle = lang === "en" ? "SURVEY AREA METADATA" : "METADATA SURVEI AREA";
      doc.text(metaTitle, margin + 5, y + 6);

      // Lat, Lon, Radius grid
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59); // Slate-800
      const latText = lang === "en" ? "Latitude (Lat)     : " : "Garis Lintang (Lat): ";
      const lonText = lang === "en" ? "Longitude (Lon)    : " : "Garis Bujur (Lon) : ";
      const radText = lang === "en" ? "Search Radius     : " : "Search Radius     : ";
      const recText = lang === "en" ? "Coordinate Records : " : "Rekor Koordinat   : ";
      const obsSuffix = lang === "en" ? " observations" : " observasi";

      doc.text(latText + lat.toFixed(5) + " N/S", margin + 5, y + 13);
      doc.text(lonText + lon.toFixed(5) + " E/W", margin + 5, y + 19);
      doc.text(radText + radius + " km", margin + 100, y + 13);
      doc.text(recText + analysisData.filteredCount + obsSuffix, margin + 100, y + 19);
      y += 34;

      // Score Assessment section
      checkPageBreak(40);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(37, 99, 235); // Blue-600
      const sect1Title = lang === "en" ? "1. DATA COVERAGE & QUALITY ASSESSMENT" : "1. PENILAIAN CAKUPAN & KUALITAS DATA";
      doc.text(sect1Title, margin, y);
      y += 6;

      const getQualityLabel = (score: number) => {
        if (score > 0.65) {
          return lang === "en" 
            ? "HIGH COVERAGE (Robust and representative biological data)" 
            : "CAKUPAN TINGGI (Data biologis kuat dan representatif)";
        }
        if (score > 0.35) {
          return lang === "en"
            ? "MEDIUM COVERAGE (Partial taxonomic representation)"
            : "CAKUPAN SEDANG (Beberapa kelompok taksonomi dominan)";
        }
        return lang === "en"
          ? "LOW COVERAGE (Critical gaps in biological records)"
          : "CAKUPAN RENDAH (Kritis terjadi kekosongan pencatatan biologis)";
      };

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      const overallLabel = lang === "en" ? "Combined Quality Score (Overall Score) : " : "Skor Kualitas Gabungan (Overall Score) : ";
      doc.text(overallLabel + Math.round(analysisData.coverageScore * 100) + "%", margin, y);
      doc.setFont("Helvetica", "bold");
      const classLabel = lang === "en" ? "Classification: " : "Klasifikasi: ";
      doc.text(classLabel + getQualityLabel(analysisData.coverageScore), margin, y + 5);
      
      doc.setFont("Helvetica", "normal");
      const divLabel = lang === "en" ? "Taxonomic Diversity Score (Taxonomy Diversity) : " : "Skor Diversitas Taksonomi (Taxonomy Diversity) : ";
      const denLabel = lang === "en" ? "Occurrence Density Score (Occurrence Density) : " : "Skor Kepadatan Observasi (Occurrence Density) : ";
      doc.text(divLabel + Math.round(analysisData.diversityScore * 100) + "%", margin, y + 11);
      doc.text(denLabel + Math.round(analysisData.densityScore * 100) + "%", margin, y + 16);
      y += 24;

      // Taxonomy breakdown table
      checkPageBreak(50);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(37, 99, 235);
      const sect2Title = lang === "en" ? "2. TAXONOMIC DISTRIBUTION TABLE" : "2. TABEL DISTRIBUSI TAKSONOMI";
      doc.text(sect2Title, margin, y);
      y += 6;

      // Table Header
      doc.setFillColor(241, 245, 249); // Slate-100
      doc.rect(margin, y, pageWidth - (margin * 2), 7, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      
      const col1Title = lang === "en" ? "BIOLOGICAL CLASS" : "KELAS BIOLOGIS";
      const col2Title = lang === "en" ? "NUMBER OF OBSERVATION RECORDS" : "JUMLAH REKOR OBSERVASI";
      const col3Title = lang === "en" ? "PROPORTIONAL PERCENTAGE" : "PERSENTASE PROPORSIONAL";
      
      doc.text(col1Title, margin + 4, y + 5);
      doc.text(col2Title, margin + 80, y + 5);
      doc.text(col3Title, margin + 145, y + 5);
      y += 7;

      const sortedTaxon = Object.entries(analysisData.taxonomy)
        .sort((a, b) => b[1] - a[1]);

      doc.setFont("Helvetica", "normal");
      doc.setTextColor(30, 41, 59);
      
      if (sortedTaxon.length === 0) {
        const noRecText = lang === "en" 
          ? "No biological observation records registered in this area." 
          : "Tidak ada rekor observasi taksonomi yang terdaftar dalam area ini.";
        doc.text(noRecText, margin + 5, y + 6);
        y += 10;
      } else {
        sortedTaxon.forEach(([name, count]) => {
          checkPageBreak(12);
          doc.line(margin, y, pageWidth - margin, y); // Row lines
          const pct = analysisData.filteredCount > 0 
            ? ((count / analysisData.filteredCount) * 100).toFixed(1) + "%" 
            : "0%";
          const countStr = lang === "en" ? `${count} records` : `${count} data`;
          doc.text(name, margin + 4, y + 6);
          doc.text(countStr, margin + 80, y + 6);
          doc.text(pct, margin + 145, y + 6);
          y += 9;
        });
      }
      y += 5;

      // Identified gaps
      checkPageBreak(40);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(37, 99, 235);
      const sect3Title = lang === "en" ? "3. IDENTIFICATION OF TAXONOMIC GAPS" : "3. IDENTIFIKASI KESENJANGAN TAKSONOMI";
      doc.text(sect3Title, margin, y);
      y += 6;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const gapIntro = lang === "en"
        ? "This category highlights key biological groups that have less than 5 observation records:"
        : "Kategori ini menandai kelompok biologis penting yang memiliki kurang dari 5 rekor observasi:";
      doc.text(gapIntro, margin, y);
      y += 7;

      if (analysisData.gaps.length === 0) {
        doc.setFont("Helvetica", "bold");
        doc.setTextColor(16, 185, 129); // emerald-500
        const perfectGaps = lang === "en"
          ? "Exceptional! No significant taxonomic gaps identified in this coordinate radius."
          : "Sempurna! Tidak teridentifikasi kesenjangan taksonomi utama di wilayah ini.";
        doc.text(perfectGaps, margin, y);
        y += 8;
      } else {
        doc.setFont("Helvetica", "normal");
        doc.setTextColor(225, 29, 72); // rose-600
        analysisData.gaps.forEach((gap, index) => {
          checkPageBreak(10);
          doc.text("- " + gap, margin + 4, y);
          y += 6;
        });
      }
      y += 6;

      // Recommendations
      checkPageBreak(40);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(37, 99, 235);
      const sect4Title = lang === "en" ? "4. FIELD SURVEY RECOMMENDATIONS" : "4. PROGRAM REKOMENDASI SURVEI LAPANGAN";
      doc.text(sect4Title, margin, y);
      y += 6;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const recIntro = lang === "en"
        ? "Tactical survey interventions suggested based on data gap profiles:"
        : "Langkah taktis yang kami sarankan berdasarkan analisis profil kesenjangan data:";
      doc.text(recIntro, margin, y);
      y += 7;

      doc.setTextColor(30, 41, 59);
      analysisData.recommendations.forEach((rec, index) => {
        checkPageBreak(20);
        doc.setFont("Helvetica", "bold");
        const stepWord = lang === "en" ? "Step " : "Langkah ";
        doc.text(stepWord + (index + 1) + ":", margin + 4, y);
        doc.setFont("Helvetica", "normal");
        const lines = doc.splitTextToSize(rec, pageWidth - (margin * 2) - 15);
        doc.text(lines, margin + 20, y);
        y += (lines.length * 4.5) + 3;
      });

      // Trigger actual download of A4 PDF
      const pdfFn = lang === "en" ? "GBIF_Biodiversity_Gap_Report_" : "Laporan_Kesenjangan_GBIF_";
      doc.save(`${pdfFn}${lat.toFixed(4)}_${lon.toFixed(4)}.pdf`);
      setIsPdfSuccess(true);
      setTimeout(() => setIsPdfSuccess(false), 3000);
    } catch (e) {
      console.error("PDF generation failed:", e);
    } finally {
      setIsPdfLoading(false);
    }
  };

  // 2. Export Taxonomy Datasheet as CSV
  const handleDownloadCSV = () => {
    try {
      let csvContent = "";
      
      const titleCsv = lang === "en" ? "GBIF GAP EXPLORER - REGIONAL TAXONOMY DATASET" : "GBIF GAP EXPLORER - DATASET TAKSONOMI WILAYAH";
      const latCsv = lang === "en" ? "Latitude Coordinates (Lat)" : "Koordinat Lintang (Lat)";
      const lonCsv = lang === "en" ? "Longitude Coordinates (Lon)" : "Koordinat Bujur (Lon)";
      const radCsv = lang === "en" ? "Radius Coverage (km)" : "Jangkauan Radius (km)";
      const totalCsv = lang === "en" ? "Total Regional Observations" : "Total Observasi Wilayah";
      const fileHeaderCsv = lang === "en" 
        ? "Biological Class;Record Count;Proportional Percentage\n" 
        : "Kelas Biologis;Jumlah Rekor;Persentase Proporsional\n";

      // Add titles
      csvContent += `${titleCsv}\n`;
      csvContent += `${latCsv};${lat.toFixed(5)}\n`;
      csvContent += `${lonCsv};${lon.toFixed(5)}\n`;
      csvContent += `${radCsv};${radius}\n`;
      csvContent += `${totalCsv};${analysisData.filteredCount}\n\n`;

      // Header row
      csvContent += fileHeaderCsv;

      Object.entries(analysisData.taxonomy)
        .sort((a, b) => b[1] - a[1])
        .forEach(([group, count]) => {
          const pct = analysisData.filteredCount > 0 
            ? ((count / analysisData.filteredCount) * 100).toFixed(2) + "%" 
            : "0%";
          // Escape delimiter
          const escapedGroup = group.replace(/"/g, '""');
          csvContent += `"${escapedGroup}";${count};${pct}\n`;
        });

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      const fnCsv = lang === "en" ? "biodiversity_taxonomy_datasheet_" : "datasheet_taksonomi_";
      link.setAttribute("download", `${fnCsv}${lat.toFixed(4)}_${lon.toFixed(4)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsCsvSuccess(true);
      setTimeout(() => setIsCsvSuccess(false), 3000);
    } catch (e) {
      console.error("CSV generation failed:", e);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col gap-4 mt-1" id="export-panel-box">
      <div>
        <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 text-blue-600" />
          {t.reportTitle}
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
          {t.reportSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* PDF Download Button */}
        <button
          onClick={handleDownloadPDF}
          disabled={isPdfLoading}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            isPdfSuccess
              ? "bg-green-50 border-green-300 text-green-700 font-bold"
              : "bg-slate-900 border-slate-900 text-white hover:bg-slate-800"
          }`}
          title={lang === "en" ? "Download Complete PDF Report" : "Unduh Laporan Lengkap PDF"}
        >
          {isPdfLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isPdfSuccess ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}
          {isPdfSuccess ? (lang === "en" ? "Saved" : "Tersimpan") : (lang === "en" ? "PDF Report" : "Laporan PDF")}
        </button>

        {/* CSV Download Button */}
        <button
          onClick={handleDownloadCSV}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            isCsvSuccess
              ? "bg-green-50 border-green-300 text-green-700 font-bold"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
          title={lang === "en" ? "Download CSV Datasheet" : "Unduh Datasheet CSV"}
        >
          {isCsvSuccess ? <Check className="w-3.5 h-3.5" /> : <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />}
          {isCsvSuccess ? (lang === "en" ? "Saved" : "Tersalin") : (lang === "en" ? "CSV Datasheet" : "Datasheet CSV")}
        </button>
      </div>
    </div>
  );
}
