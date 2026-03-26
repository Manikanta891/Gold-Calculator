import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, History, X, Download, FileText, RefreshCw } from 'lucide-react';
import { jsPDF } from 'jspdf';

const generateBillNumber = () => {
  const counter = parseInt(localStorage.getItem('billCounter') || '0') + 1;
  localStorage.setItem('billCounter', counter.toString());
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `GJ${year}${month}${day}${counter.toString().padStart(4, '0')}`;
};

export default function GoldCalculator() {
  const [goldRate, setGoldRate] = useState('');
  const [netWeight, setNetWeight] = useState('');
  const [makingCharges, setMakingCharges] = useState('');
  const [stones, setStones] = useState([{ rate: '', quantity: '' }]);
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [billHistory, setBillHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [currentBillNumber, setCurrentBillNumber] = useState('');
  const [selectedWastage, setSelectedWastage] = useState('');

  useEffect(() => {
    const savedHistory = localStorage.getItem('goldBillHistory');
    if (savedHistory) {
      setBillHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    if (billHistory.length > 0) {
      localStorage.setItem('goldBillHistory', JSON.stringify(billHistory));
    }
  }, [billHistory]);

  const addStone = () => {
    setStones([...stones, { rate: '', quantity: '' }]);
  };

  const removeStone = (index) => {
    const newStones = stones.filter((_, i) => i !== index);
    setStones(newStones.length > 0 ? newStones : [{ rate: '', quantity: '' }]);
  };

  const updateStone = (index, field, value) => {
    const newStones = [...stones];
    newStones[index][field] = value;
    setStones(newStones);
  };

  const saveBill = (calculatedResults, totalStoneRate) => {
    const bill = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      billNumber: currentBillNumber,
      goldRate: parseFloat(goldRate),
      netWeight: parseFloat(netWeight),
      makingCharges: parseFloat(makingCharges),
      stones: stones.filter(s => s.rate && s.quantity),
      totalStoneRate,
      results: calculatedResults,
      selectedWastage: selectedWastage || '1'
    };

    const newHistory = [bill, ...billHistory].slice(0, 20);
    setBillHistory(newHistory);
  };

  const loadBill = (bill) => {
    setCurrentBillNumber(bill.billNumber);
    setGoldRate(bill.goldRate.toString());
    setNetWeight(bill.netWeight.toString());
    setMakingCharges(bill.makingCharges.toString());
    setStones(bill.stones.length > 0 ? bill.stones : [{ rate: '', quantity: '' }]);
    setShowHistory(false);
    setSelectedWastage(bill.selectedWastage);
  };

  const deleteBill = (id) => {
    const newHistory = billHistory.filter(bill => bill.id !== id);
    setBillHistory(newHistory);
    localStorage.setItem('goldBillHistory', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all bill history?')) {
      setBillHistory([]);
      localStorage.removeItem('goldBillHistory');
    }
  };

  const downloadBillAsPDF = (bill) => {
    const selectedResult = bill.results.find(r => r.percentage === parseInt(bill.selectedWastage));
    const doc = new jsPDF();
    
    doc.setFillColor(255, 193, 7);
    doc.rect(0, 0, 210, 45, 'F');
    
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('GOLD JEWELLERY BILL', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Premium Quality Gold Calculator', 105, 30, { align: 'center' });
    
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(10);
    doc.text(`Bill Number: ${bill.billNumber}`, 20, 55);
    doc.text(`Date: ${bill.date}`, 20, 62);
    
    doc.setDrawColor(255, 193, 7);
    doc.setLineWidth(1);
    doc.line(20, 68, 190, 68);
    
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill Details', 20, 78);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const details = [
      ['Gold Rate (per gram):', `Rs. ${bill.goldRate.toFixed(2)}`],
      ['Net Weight:', `${bill.netWeight} grams`],
      ['Making Charges:', `Rs. ${bill.makingCharges.toFixed(2)}`],
      ['Wastage Percentage:', `${bill.selectedWastage}%`],
    ];
    
    let yPos = 86;
    details.forEach(([label, value]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, 20, yPos);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'bold');
      doc.text(value, 80, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 7;
    });
    
    if (bill.stones.length > 0) {
      yPos += 5;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Stones', 20, yPos);
      yPos += 7;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      bill.stones.forEach((stone, i) => {
        doc.setTextColor(100, 100, 100);
        doc.text(`Stone ${i + 1}: Rs. ${stone.rate} x ${stone.quantity}`, 25, yPos);
        doc.setTextColor(30, 30, 30);
        doc.text(`= Rs. ${(stone.rate * stone.quantity).toFixed(2)}`, 100, yPos);
        yPos += 6;
      });
      
      doc.setTextColor(100, 100, 100);
      doc.text('Total Stone Cost:', 25, yPos);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'bold');
      doc.text(`Rs. ${bill.totalStoneRate.toFixed(2)}`, 100, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 10;
    }
    
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Cost Breakdown', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    if (selectedResult) {
      const breakdown = [
        ['Gold Cost:', `Rs. ${selectedResult.breakdown.goldCost}`],
        ['Stone Cost:', `Rs. ${selectedResult.breakdown.stoneCost}`],
        ['Making Charges:', `Rs. ${selectedResult.breakdown.makingCharges}`],
        ['Tax (3%):', `Rs. ${selectedResult.breakdown.tax}`],
      ];
      
      breakdown.forEach(([label, value]) => {
        doc.setTextColor(100, 100, 100);
        doc.text(label, 20, yPos);
        doc.setTextColor(30, 30, 30);
        doc.text(value, 80, yPos);
        yPos += 7;
      });
    }
    
    doc.setFillColor(34, 197, 94);
    doc.rect(15, yPos + 5, 175, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL AMOUNT:', 25, yPos + 18);
    doc.setFontSize(16);
    doc.text(`Rs. ${selectedResult ? selectedResult.totalCost : 'N/A'}`, 100, yPos + 18);
    
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('(Including 3% GST)', 25, yPos + 35);
    
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text('Thank you for your business!', 105, 280, { align: 'center' });
    
    doc.save(`${bill.billNumber}.pdf`);
  };

  const downloadCurrentBillAsPDF = () => {
    if (results.length === 0) return;
    
    const wastage = selectedWastage || '1';
    const selectedResult = results.find(r => r.percentage === parseInt(wastage));
    const totalStoneRate = stones.reduce((sum, s) => sum + (parseFloat(s.rate) || 0) * (parseFloat(s.quantity) || 0), 0);
    
    const doc = new jsPDF();
    
    doc.setFillColor(255, 193, 7);
    doc.rect(0, 0, 210, 45, 'F');
    
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('GOLD JEWELLERY BILL', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Premium Quality Gold Calculator', 105, 30, { align: 'center' });
    
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(10);
    doc.text(`Bill Number: ${currentBillNumber}`, 20, 55);
    doc.text(`Date: ${new Date().toLocaleString()}`, 20, 62);
    
    doc.setDrawColor(255, 193, 7);
    doc.setLineWidth(1);
    doc.line(20, 68, 190, 68);
    
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill Details', 20, 78);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const details = [
      ['Gold Rate (per gram):', `Rs. ${goldRate}`],
      ['Net Weight:', `${netWeight} grams`],
      ['Making Charges:', `Rs. ${makingCharges}`],
      ['Wastage Percentage:', `${wastage}%`],
    ];
    
    let yPos = 86;
    details.forEach(([label, value]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, 20, yPos);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'bold');
      doc.text(value, 80, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 7;
    });
    
    const filteredStones = stones.filter(s => s.rate && s.quantity);
    if (filteredStones.length > 0) {
      yPos += 5;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Stones', 20, yPos);
      yPos += 7;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      filteredStones.forEach((stone, i) => {
        doc.setTextColor(100, 100, 100);
        doc.text(`Stone ${i + 1}: Rs. ${stone.rate} x ${stone.quantity}`, 25, yPos);
        doc.setTextColor(30, 30, 30);
        doc.text(`= Rs. ${(stone.rate * stone.quantity).toFixed(2)}`, 100, yPos);
        yPos += 6;
      });
      
      doc.setTextColor(100, 100, 100);
      doc.text('Total Stone Cost:', 25, yPos);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'bold');
      doc.text(`Rs. ${totalStoneRate.toFixed(2)}`, 100, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 10;
    }
    
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Cost Breakdown', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const breakdown = [
      ['Gold Cost:', `Rs. ${selectedResult.breakdown.goldCost}`],
      ['Stone Cost:', `Rs. ${selectedResult.breakdown.stoneCost}`],
      ['Making Charges:', `Rs. ${selectedResult.breakdown.makingCharges}`],
      ['Tax (3%):', `Rs. ${selectedResult.breakdown.tax}`],
    ];
    
    breakdown.forEach(([label, value]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, 20, yPos);
      doc.setTextColor(30, 30, 30);
      doc.text(value, 80, yPos);
      yPos += 7;
    });
    
    doc.setFillColor(34, 197, 94);
    doc.rect(15, yPos + 5, 175, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL AMOUNT:', 25, yPos + 18);
    doc.setFontSize(16);
    doc.text(`Rs. ${selectedResult.totalCost}`, 100, yPos + 18);
    
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('(Including 3% GST)', 25, yPos + 35);
    
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text('Thank you for your business!', 105, 280, { align: 'center' });
    
    doc.save(`${currentBillNumber}.pdf`);
  };

  const calculateCosts = () => {
    const rate = parseFloat(goldRate);
    const weight = parseFloat(netWeight);
    const charges = parseFloat(makingCharges);

    if (isNaN(rate) || isNaN(weight) || isNaN(charges)) {
      alert('Please fill in all required fields with valid numbers');
      return;
    }

    if (rate <= 0 || weight <= 0 || charges < 0) {
      alert('Please enter valid positive numbers for Gold Rate and Weight');
      return;
    }

    const newBillNumber = generateBillNumber();
    setCurrentBillNumber(newBillNumber);

    let totalStoneRate = 0;
    for (const stone of stones) {
      const stoneRate = parseFloat(stone.rate) || 0;
      const stoneQty = parseFloat(stone.quantity) || 0;
      totalStoneRate += stoneRate * stoneQty;
    }

    const calculatedResults = [];
    for (let i = 1; i < 40; i++) {
      const totalWeight = weight * (1 + i / 100);
      const totalGoldCost = totalWeight * rate;
      let totalCost = totalStoneRate + charges + totalGoldCost;
      const tax = totalCost * 0.03;
      totalCost += tax;
      
      calculatedResults.push({
        percentage: i,
        totalCost: totalCost.toFixed(2),
        breakdown: {
          goldCost: totalGoldCost.toFixed(2),
          stoneCost: totalStoneRate.toFixed(2),
          makingCharges: charges.toFixed(2),
          tax: tax.toFixed(2)
        }
      });
    }

    setResults(calculatedResults);
    setShowResults(true);
    setSelectedWastage('1');
    
    saveBill(calculatedResults, totalStoneRate);
  };

  const reset = () => {
    setGoldRate('');
    setNetWeight('');
    setMakingCharges('');
    setStones([{ rate: '', quantity: '' }]);
    setResults([]);
    setShowResults(false);
    setCurrentBillNumber('');
    setSelectedWastage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-amber-600 to-amber-500 p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 backdrop-blur p-3 rounded-xl">
                  <Calculator className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-white">Gold Cost Calculator</h1>
                  <p className="text-amber-100 text-sm">Calculate gold costs with wastage</p>
                </div>
              </div>
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur text-white rounded-xl transition-all duration-200 font-medium"
              >
                <History className="w-5 h-5" />
                History ({billHistory.length})
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8">
            {!showResults ? (
              <div className="space-y-8">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Gold Rate per Gram (Rs)
                    </label>
                    <input
                      type="number"
                      value={goldRate}
                      onChange={(e) => setGoldRate(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all bg-slate-50 text-lg"
                      placeholder="6500"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Net Weight (grams)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={netWeight}
                      onChange={(e) => setNetWeight(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all bg-slate-50 text-lg"
                      placeholder="10.5"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Making Charges (Rs)
                    </label>
                    <input
                      type="number"
                      value={makingCharges}
                      onChange={(e) => setMakingCharges(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all bg-slate-50 text-lg"
                      placeholder="5000"
                      required
                    />
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-5">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
                      <span className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-white text-sm">S</span>
                      Stones (Optional)
                    </h3>
                    <button
                      onClick={addStone}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>

                  <div className="space-y-3">
                    {stones.map((stone, index) => (
                      <div key={index} className="flex gap-3 items-center bg-white rounded-lg p-3 shadow-sm">
                        <div className="flex-1">
                          <input
                            type="number"
                            value={stone.rate}
                            onChange={(e) => updateStone(index, 'rate', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                            placeholder={`Stone ${index + 1} Rate (Rs)`}
                          />
                        </div>
                        <div className="w-24">
                          <input
                            type="number"
                            value={stone.quantity}
                            onChange={(e) => updateStone(index, 'quantity', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                            placeholder="Qty"
                          />
                        </div>
                        {stones.length > 1 && (
                          <button
                            onClick={() => removeStone(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={calculateCosts}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-white py-4 rounded-xl font-bold text-lg hover:from-amber-700 hover:to-amber-600 transition-all duration-200 shadow-lg shadow-amber-500/30 flex items-center justify-center gap-3"
                >
                  <Calculator className="w-6 h-6" />
                  Calculate Costs
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-colors font-medium"
                  >
                    <RefreshCw className="w-4 h-4" />
                    New Calculation
                  </button>
                  <button
                    onClick={downloadCurrentBillAsPDF}
                    className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors font-medium shadow-lg shadow-green-600/30"
                  >
                    <FileText className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-6 border-2 border-amber-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-800">Bill Summary</h2>
                    <span className="px-4 py-1.5 bg-amber-500 text-white rounded-full text-sm font-semibold">
                      {currentBillNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl p-4 shadow-sm">
                      <p className="text-slate-500 text-sm">Gold Rate</p>
                      <p className="text-2xl font-bold text-slate-800">Rs. {goldRate}/g</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm">
                      <p className="text-slate-500 text-sm">Net Weight</p>
                      <p className="text-2xl font-bold text-slate-800">{netWeight}g</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm">
                      <p className="text-slate-500 text-sm">Making Charges</p>
                      <p className="text-2xl font-bold text-slate-800">Rs. {makingCharges}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700">
                    Select Wastage Percentage for Final Bill:
                  </label>
                  <select
                    value={selectedWastage}
                    onChange={(e) => setSelectedWastage(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-slate-50 text-lg font-medium"
                  >
                    <option value="">Select wastage percentage</option>
                    {results.map((result) => (
                      <option key={result.percentage} value={result.percentage}>
                        {result.percentage}% wastage - Rs. {result.totalCost}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedWastage && (() => {
                  const selected = results.find(r => r.percentage === parseInt(selectedWastage));
                  return (
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl shadow-green-500/30">
                      <h3 className="text-lg font-semibold mb-4 opacity-90">Final Amount</h3>
                      <p className="text-4xl md:text-5xl font-bold mb-4">Rs. {selected.totalCost}</p>
                      <div className="grid grid-cols-2 gap-3 text-sm opacity-90">
                        <div className="bg-white/20 rounded-lg p-3">
                          <p className="opacity-75">Gold Cost</p>
                          <p className="font-semibold">Rs. {selected.breakdown.goldCost}</p>
                        </div>
                        <div className="bg-white/20 rounded-lg p-3">
                          <p className="opacity-75">Stone Cost</p>
                          <p className="font-semibold">Rs. {selected.breakdown.stoneCost}</p>
                        </div>
                        <div className="bg-white/20 rounded-lg p-3">
                          <p className="opacity-75">Making Charges</p>
                          <p className="font-semibold">Rs. {selected.breakdown.makingCharges}</p>
                        </div>
                        <div className="bg-white/20 rounded-lg p-3">
                          <p className="opacity-75">GST (3%)</p>
                          <p className="font-semibold">Rs. {selected.breakdown.tax}</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="bg-slate-50 rounded-xl overflow-hidden">
                  <div className="bg-slate-800 text-white px-4 py-3">
                    <h3 className="font-semibold">Wastage Cost Table (1% - 39%)</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-slate-100 text-slate-600 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold">Wastage %</th>
                          <th className="px-4 py-3 text-right font-semibold">Total Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((result, index) => (
                          <tr
                            key={index}
                            className={`${
                              selectedWastage === result.percentage.toString()
                                ? 'bg-green-100 border-l-4 border-green-500'
                                : index % 2 === 0
                                ? 'bg-white'
                                : 'bg-slate-50'
                            } cursor-pointer hover:bg-amber-50 transition-colors`}
                            onClick={() => setSelectedWastage(result.percentage.toString())}
                          >
                            <td className="px-4 py-3 font-medium">{result.percentage}%</td>
                            <td className="px-4 py-3 text-right font-bold">Rs. {result.totalCost}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-100 px-6 py-4 text-center">
            <p className="text-slate-600 text-sm">Automatically saves bills to browser storage</p>
          </div>
        </div>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <History className="w-6 h-6" />
                Bill History
              </h2>
              <div className="flex gap-2">
                {billHistory.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="px-4 py-2 text-sm bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-80px)] p-6">
              {billHistory.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History className="w-10 h-10 text-slate-400" />
                  </div>
                  <p className="text-xl font-semibold text-slate-600 mb-2">No bills yet</p>
                  <p className="text-slate-400">Your calculations will appear here</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {billHistory.map((bill) => (
                    <div
                      key={bill.id}
                      className="border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-amber-300 transition-all bg-white"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-bold">
                            {bill.billNumber}
                          </span>
                          <p className="text-sm text-slate-500 mt-2">{bill.date}</p>
                        </div>
                        <p className="text-lg font-bold text-green-600">
                          Rs. {bill.results.find(r => r.percentage === parseInt(bill.selectedWastage))?.totalCost || 'N/A'}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                        <div className="bg-slate-50 rounded-lg p-2">
                          <p className="text-slate-500 text-xs">Gold Rate</p>
                          <p className="font-semibold">Rs. {bill.goldRate}/g</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-2">
                          <p className="text-slate-500 text-xs">Weight</p>
                          <p className="font-semibold">{bill.netWeight}g</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-2">
                          <p className="text-slate-500 text-xs">Wastage</p>
                          <p className="font-semibold">{bill.selectedWastage}%</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => loadBill(bill)}
                          className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => downloadBillAsPDF(bill)}
                          className="flex items-center justify-center gap-1 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                          PDF
                        </button>
                        <button
                          onClick={() => deleteBill(bill.id)}
                          className="px-3 py-2 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
