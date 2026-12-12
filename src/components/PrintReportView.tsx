import React from 'react';
import { PollingBooth } from '../types';
import { Printer } from 'lucide-react';

interface PrintReportViewProps {
  booths: PollingBooth[];
  selectedConstituency: string;
  onClose: () => void;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  booths,
  selectedConstituency,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto p-6 sm:p-10 text-slate-900">
      <div className="flex items-center justify-between pb-6 border-b border-slate-200 print:hidden">
        <div>
          <h2 className="text-lg font-bold text-slate-900">प्रिंट रिपोर्ट पूर्वावलोकन</h2>
          <p className="text-xs text-slate-500">प्रिंट करने के लिए बटन दबाएं या Ctrl + P दबाएं</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>प्रिंट रिपोर्ट</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            बंद करें
          </button>
        </div>
      </div>

      <div className="mt-4 text-center space-y-1 border-b-2 border-slate-900 pb-4">
        <h1 className="text-xl font-bold uppercase tracking-wider">Booth Facilities Dashboard</h1>
        <h2 className="text-base font-semibold">मतदान केंद्र बुनियादी सुविधाएं (AMF) विवरण तालिका</h2>
        <div className="flex justify-center items-center gap-6 text-xs text-slate-600 pt-1 tabular-nums">
          <span>
            विधानसभा क्षेत्र: <strong>{selectedConstituency || 'समस्त'}</strong>
          </span>
          <span>·</span>
          <span>
            कुल बूथ संख्या: <strong>{booths.length}</strong>
          </span>
          <span>·</span>
          <span>
            रिपोर्ट तिथि: <strong>{new Date().toLocaleDateString('hi-IN')}</strong>
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 text-center">
              <th className="border border-slate-300 p-2">विधानसभा क्षेत्र</th>
              <th className="border border-slate-300 p-2 w-16">बूथ सं०</th>
              <th className="border border-slate-300 p-2 text-left">बूथ का नाम</th>
              <th className="border border-slate-300 p-1.5">रैम्प</th>
              <th className="border border-slate-300 p-1.5">पीने का पानी</th>
              <th className="border border-slate-300 p-1.5">पर्याप्त विद्युत व्यवस्था</th>
              <th className="border border-slate-300 p-1.5">पर्याप्त फर्नीचर</th>
              <th className="border border-slate-300 p-1.5">शौचालय</th>
              <th className="border border-slate-300 p-1.5">शेड</th>
              <th className="border border-slate-300 p-2 text-left">टिप्पणी</th>
            </tr>
          </thead>
          <tbody>
            {booths.map(b => (
              <tr key={b.rowIndex} className="border-b border-slate-200">
                <td className="border border-slate-300 p-2 font-medium">{b.constituency}</td>
                <td className="border border-slate-300 p-2 font-mono font-bold text-center tabular-nums">
                  {b.boothNo}
                </td>
                <td className="border border-slate-300 p-2 font-semibold">{b.boothName}</td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">{b.ramp || '-'}</td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">{b.water || '-'}</td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">
                  {b.electricity || '-'}
                </td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">{b.furniture || '-'}</td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">{b.toilet || '-'}</td>
                <td className="border border-slate-300 p-1.5 text-center font-semibold">{b.shed || '-'}</td>
                <td className="border border-slate-300 p-2 text-slate-700">{b.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
