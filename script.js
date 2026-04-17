document.addEventListener('DOMContentLoaded', () => {

    // --- Dark Mode Toggle ---
    const darkModeBtn = document.getElementById('dark-mode-toggle');
    const moonIcon = document.getElementById('moon-icon');
    const sunIcon = document.getElementById('sun-icon');
    
    darkModeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.documentElement.removeAttribute('data-theme');
            moonIcon.style.display = 'block';
            sunIcon.style.display = 'none';
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'block';
        }
    });

    // --- Scroll Progress Tracker ---
    const progressBar = document.getElementById('progress-bar');
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    });

    // --- Graph Canvas Animation ---
    const canvas = document.getElementById('gnn-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        
        // Nodes: A(center), B(left), C(right)
        const nodes = {
            A: { x: 200, y: 150, label: 'A', value: '2' },
            B: { x: 100, y: 50, label: 'B', value: '4' },
            C: { x: 300, y: 50, label: 'C', value: '6' }
        };

        let time = 0;

        function drawGraph() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw edges
            ctx.beginPath();
            ctx.moveTo(nodes.B.x, nodes.B.y);
            ctx.lineTo(nodes.A.x, nodes.A.y);
            ctx.moveTo(nodes.C.x, nodes.C.y);
            ctx.lineTo(nodes.A.x, nodes.A.y);
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            ctx.strokeStyle = isDark ? '#cbd5e1' : '#6b7280';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Draw flowing messages
            const t = (Math.sin(time) + 1) / 2; // 0 to 1
            const msgB_to_A = {
                x: nodes.B.x + (nodes.A.x - nodes.B.x) * t,
                y: nodes.B.y + (nodes.A.y - nodes.B.y) * t
            };
            const msgC_to_A = {
                x: nodes.C.x + (nodes.A.x - nodes.C.x) * t,
                y: nodes.C.y + (nodes.A.y - nodes.C.y) * t
            };
            
            ctx.fillStyle = '#ec4899';
            ctx.beginPath(); ctx.arc(msgB_to_A.x, msgB_to_A.y, 6, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(msgC_to_A.x, msgC_to_A.y, 6, 0, Math.PI*2); ctx.fill();

            // Draw nodes
            Object.values(nodes).forEach(n => {
                ctx.beginPath();
                ctx.arc(n.x, n.y, 20, 0, Math.PI * 2);
                ctx.fillStyle = n.label === 'A' ? '#4f46e5' : '#818cf8';
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = '#fff';
                ctx.stroke();
                
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 16px Outfit';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(n.label, n.x, n.y);
            });
            
            time += 0.03;
            requestAnimationFrame(drawGraph);
        }
        drawGraph();
    }

    // --- Numerical Example ---
    const nextAggBtn = document.getElementById('next-agg-step');
    const mathStep = document.getElementById('math-step');
    const nodeABadge = document.getElementById('node-a-badge');
    const nodeAVal = document.getElementById('node-a-val');
    
    if (nextAggBtn) {
        nextAggBtn.addEventListener('click', () => {
            mathStep.classList.remove('hidden');
            nodeAVal.innerText = '4';
            nodeABadge.classList.add('updated');
            nextAggBtn.style.display = 'none'; // hide button after step
        });
    }

    // --- Quiz Logic ---
    const quizData = [
        { q: "What is a node in a graph?", opts: ["A mathematical equation", "An entity or object", "A type of variable"], ans: 1 },
        { q: "What does GNN learn from?", opts: ["Only node features", "Only the connections (edges)", "Both node features and its neighbors"], ans: 2 },
        { q: "Which data best suits GNN?", opts: ["Images", "Tabular data", "Connected data / Networks", "Text sequences"], ans: 2 },
        { q: "What happens during message passing?", opts: ["Nodes share information with neighbors", "Nodes delete their edges", "The graph disconnects"], ans: 0 },
        { q: "What is a limitation of GNNs?", opts: ["They only work on images", "Large graphs are computationally expensive", "They cannot handle numbers"], ans: 1 }
    ];

    let currentQ = 0;
    let score = 0;
    
    const quizQuestionContainer = document.getElementById('quiz-question-container');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const quizResult = document.getElementById('quiz-result');
    const scoreText = document.getElementById('score-text');

    window.resetQuiz = function() {
        currentQ = 0;
        score = 0;
        quizResult.classList.add('hidden');
        quizQuestionContainer.classList.remove('hidden');
        loadQuestion();
    };

    function loadQuestion() {
        if(currentQ >= quizData.length) {
            // Show result
            quizQuestionContainer.classList.add('hidden');
            quizResult.classList.remove('hidden');
            scoreText.innerText = score;
            return;
        }

        const data = quizData[currentQ];
        questionText.innerText = `Question ${currentQ + 1}/5: ${data.q}`;
        optionsContainer.innerHTML = '';
        
        data.opts.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;
            btn.onclick = () => checkAnswer(index, btn);
            optionsContainer.appendChild(btn);
        });
    }

    function checkAnswer(selectedIndex, btn) {
        const correctIndex = quizData[currentQ].ans;
        const allBtns = optionsContainer.querySelectorAll('.option-btn');
        allBtns.forEach(b => b.disabled = true);
        
        if(selectedIndex === correctIndex) {
            btn.classList.add('correct');
            score++;
        } else {
            btn.classList.add('wrong');
            allBtns[correctIndex].classList.add('correct');
        }

        setTimeout(() => {
            currentQ++;
            loadQuestion();
        }, 1200);
    }

    // Init quiz
    if(optionsContainer) {
        loadQuestion();
    }

    // --- Beginner Tip Popup ---
    const tipPopup = document.getElementById('beginner-tip');
    const closeTipBtn = document.getElementById('close-tip-btn');
    
    if (tipPopup) {
        setTimeout(() => {
            tipPopup.style.display = 'block';
        }, 3000);
        
        closeTipBtn.addEventListener('click', () => {
            tipPopup.style.display = 'none';
        });
    }
});
