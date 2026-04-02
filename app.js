document.getElementById('csvFile')
.addEventListener('change',function(e){
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload= function(e){
        const text = e.target.result;
        const rows = parseCSV(text);
        analyze(rows);
    };
    reader.readAsText(file);

});
function parseCSV(text) {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());

    return lines.slice(1).map(line => {
        const values = [];
        let current = '';
        let insideQuotes = false;

        for (let char of line) {
            if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === ',' && !insideQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim());

        let row = {};
        headers.forEach((h, i) => row[h] = values[i]);
        return row;
    });
}
function analyze(rows){
    const categoryTotals={};
    const subCategoryTotals={};
    const byWhomTotals={};
    let grandTotal = 0;
    let grandIncome = 0;


    rows.forEach(row=>{
        const amount=parseFloat(row['EXPENSES']) || 0;
        const category = row['CATEGORY'];
        const subCategory = row['SUB-CATEGORY'];
        const byWhom = row['Who?'];

        grandTotal += amount;
        grandIncome += parseFloat(row['INCOME'])||0;


        categoryTotals[category] = (categoryTotals[category] || 0) + amount;
        subCategoryTotals[subCategory] = (subCategoryTotals[subCategory] || 0) + amount;
        byWhomTotals[byWhom] = (byWhomTotals[byWhom] || 0) + amount;
    });

    document.getElementById('summary').innerHTML = `
    <h2>Total Spent: ₹${grandTotal.toFixed(2)}</h2>
    <h2>Total Income: ₹${grandIncome.toFixed(2)}</h2>
    <h2>Total Saved: ₹${(grandIncome - grandTotal).toFixed(2)}</h2>
`;

    drawChart('categoryChart', 'Category Breakdown', categoryTotals);
    drawChart('subCategoryChart', 'Sub-Category Breakdown', subCategoryTotals);
    drawChart('byWhomChart', 'Spending By Whom', byWhomTotals);

    const ranked = Object.entries(subCategoryTotals)
        .sort((a, b) => b[1] - a[1]);

    let rankHTML = '<h2>Sub-Categories Ranked</h2><ol>';
    ranked.forEach(([name, amount]) => {
        rankHTML += `<li>${name} — ₹${amount.toFixed(2)}</li>`;
    });
    rankHTML += '</ol>';

    document.getElementById('summary').innerHTML += rankHTML;

    
}
function drawChart(canvasId, label, dataObj) {
    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(dataObj),
            datasets: [{
                label: label,
                data: Object.values(dataObj),
                backgroundColor: [
                    '#FF6384','#36A2EB','#FFCE56',
                    '#4BC0C0','#9966FF','#FF9F40'
                ]
            }]
        }
    });
}
