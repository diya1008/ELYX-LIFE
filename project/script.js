document.addEventListener('DOMContentLoaded', function() {
    const loadingElement = document.getElementById('loading');
    
    fetch('./data/messages.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log("Data loaded successfully:", data);
            loadingElement.style.opacity = '0';
            setTimeout(() => {
                loadingElement.style.display = 'none';
                renderTimeline(data);
                renderMetrics(data);
                renderBPTrend(data);
                renderConsults(data);
                renderPersona(data);
            }, 300);
        })
        .catch(error => {
            console.error("Error loading data:", error);
            loadingElement.innerHTML = 
                `<p style="color: #e74c3c;">Error loading data: ${error.message}</p>`;
        });
});

function renderTimeline(messages) {
    d3.select("#timeline")
        .append("ul")
        .selectAll("li")
        .data(messages)
        .enter()
        .append("li")
        .html(d => `
            <strong>${d.date} ${d.time}</strong> 
            <span style="color: #3498db;">[${d.sender} (${d.role})]</span>: ${d.text}
            <small>Reason: ${d.reason || 'Not specified'}</small>
            ${d.tags ? d.tags.map(tag => `<span class="tag">${tag}</span>`).join('') : ''}
        `);
}

function renderMetrics(messages) {
    const senderCounts = messages.reduce((acc, msg) => {
        acc[msg.sender] = (acc[msg.sender] || 0) + 1;
        return acc;
    }, {});

    const data = [{
        values: Object.values(senderCounts),
        labels: Object.keys(senderCounts),
        type: 'pie'
    }];

    const layout = { title: 'Messages by Team Member', height: 400 };
    Plotly.newPlot('metrics', data, layout);
}

// 📊 Blood Pressure Trend
function renderBPTrend(messages) {
    const bpData = messages
        .filter(m => m.tags && m.tags.includes("bp log"))
        .map(m => {
            const match = m.text.match(/(\d{2,3})\/(\d{2,3})/);
            return match ? { 
                date: m.date, 
                systolic: +match[1], 
                diastolic: +match[2] 
            } : null;
        })
        .filter(d => d);

    if (bpData.length === 0) return;

    const trace1 = {
        x: bpData.map(d => d.date),
        y: bpData.map(d => d.systolic),
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Systolic'
    };
    const trace2 = {
        x: bpData.map(d => d.date),
        y: bpData.map(d => d.diastolic),
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Diastolic'
    };

    Plotly.newPlot('metrics', [trace1, trace2], { 
        title: "BP Trend Over Time",
        height: 400 
    }, {displayModeBar: false});
}

// 📊 Consults/Workload Summary
function renderConsults(messages) {
    const consultCounts = messages.reduce((acc, msg) => {
        if (msg.role !== "Patient") {
            acc[msg.role] = (acc[msg.role] || 0) + 1;
        }
        return acc;
    }, {});

    const data = [{
        x: Object.keys(consultCounts),
        y: Object.values(consultCounts),
        type: 'bar'
    }];

    const layout = { title: 'Consults per Role', height: 400 };
    const div = document.createElement("div");
    document.getElementById("metrics").appendChild(div);
    Plotly.newPlot(div, data, layout);
}

// 🧑 Persona Summary
function renderPersona(messages) {
    const personaDiv = document.createElement("div");
    personaDiv.style.marginTop = "2rem";
    personaDiv.style.padding = "1rem";
    personaDiv.style.background = "#f8fafc";
    personaDiv.style.borderRadius = "8px";
    personaDiv.innerHTML = `
        <h2>Member Persona Analysis</h2>
        <p><strong>Name:</strong> Rohan Patel</p>
        <p><strong>Strengths:</strong> Open communicator, socially supported (wife joins walks), motivated to improve BP.</p>
        <p><strong>Challenges:</strong> BP spikes under stress, struggles with food during travel, work meetings disrupt routines.</p>
        <p><strong>Personality Tags:</strong> Travel-sensitive, Work-stressed, Nutrition-aware, Fitness-beginner.</p>
    `;
    document.body.appendChild(personaDiv);
}
