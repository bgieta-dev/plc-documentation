var humChart;

$(document).ready(function() {
    // 1. Disable cache per DMC guide
    $.ajaxSetup({ cache: false });
    
    // 2. Init UI
    initChart();
    
    // 3. Login pattern
    var spost = 'Login=admin&Password=';
    $.post("/FormLogin", spost)
        .always(function() {
            // 4. Start polling
            readArchive();
        });
});

function getDynamicLabels() {
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var today = new Date();
    var labels = [];
    
    for (var i = 7; i >= 0; i--) {
        var d = new Date();
        d.setDate(today.getDate() - i);
        if (i === 0) {
            labels.push('Now');
        } else {
            labels.push(days[d.getDay()]);
        }
    }
    return labels;
}

function initChart() {
    var ctx = document.getElementById('humidityChart');
    if (!ctx) return;
    
    humChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: getDynamicLabels(),
            datasets: [
                { label: 'Sensor 1', data: [], borderColor: 'red', fill: false },
                { label: 'Sensor 2', data: [], borderColor: 'blue', fill: false },
                { label: 'Sensor 3', data: [], borderColor: 'green', fill: false },
                { label: 'Sensor 4', data: [], borderColor: 'orange', fill: false },
                { label: 'Sensor 5', data: [], borderColor: 'purple', fill: false },
                { label: 'Sensor 6', data: [], borderColor: 'brown', fill: false }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: { min: 0, max: 100 }
            }
        }
    });
}

function readArchive() {
    // 5. Use $.get for HTM templates per DMC
    $.get("archiveData.htm", function(result) {
        try {
            // PLC output may contain trailing nulls or spaces
            var cleanResult = result.trim();
            var data = JSON.parse(cleanResult);
            
            for (var i = 1; i <= 6; i++) {
                var sKey = 's' + i;
                if (data[sKey]) {
                    humChart.data.datasets[i-1].data = data[sKey];
                }
            }
            humChart.update();
        } catch (e) {
            console.error("Parse error:", e);
        }
    }).always(function() {
        // 6. 10s archive update
        setTimeout(readArchive, 10000);
    });
}
