const mandalData = {
    center: '',
    topics: Array(8).fill(''),
    details: Array(8).fill(null).map(() => Array(8).fill(''))
};

let currentTopicIndex = 0;

function showStep(step) {
    document.querySelectorAll('.step-view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.step').forEach(v => v.classList.remove('active'));
    document.getElementById(`step${step}`).classList.add('active');
    document.getElementById(`step${step}-indicator`).classList.add('active');
}

function goToStep1() { showStep(1); }

function goToStep2() {
    if (!mandalData.center) {
        alert('핵심 목표를 입력해주세요');
        return;
    }
    showStep(2);
    renderTopicButtons();
    selectTopic(0);
}

function goToStep3() {
    showStep(3);
    renderFinalMandal();
}

/* STEP 1 */
document.querySelectorAll('#step1 textarea').forEach(input => {
    input.addEventListener('input', e => {
        const idx = e.target.dataset.index;
        if (idx === 'center') mandalData.center = e.target.value;
        else mandalData.topics[idx] = e.target.value;
    });
});

/* STEP 2 */
function renderTopicButtons() {
    const list = document.getElementById('topic-list');
    list.innerHTML = '';
    mandalData.topics.forEach((t, i) => {
        if (!t) return;
        const btn = document.createElement('div');
        btn.className = 'topic-item';
        btn.textContent = t;
        btn.onclick = () => selectTopic(i);
        list.appendChild(btn);
    });
}

function selectTopic(i) {
    currentTopicIndex = i;
    document.getElementById('current-topic-title').textContent = mandalData.topics[i];
    document.querySelector('[data-detail="center"]').value = mandalData.topics[i];

    document.querySelectorAll('[data-detail]').forEach(input => {
        if (input.dataset.detail !== 'center') {
            input.value = mandalData.details[i][input.dataset.detail] || '';
        }
    });
}

document.querySelectorAll('#detail-grid textarea').forEach(input => {
    input.addEventListener('input', e => {
        if (e.target.dataset.detail !== 'center') {
            mandalData.details[currentTopicIndex][e.target.dataset.detail] = e.target.value;
        }
    });
});

/* STEP 3 */
function renderFinalMandal() {
    const container = document.getElementById('final-mandal');
    container.innerHTML = '';
    const map = [0,1,2,3,-1,4,5,6,7];

    for (let s = 0; s < 9; s++) {
        const section = document.createElement('div');
        section.className = 'mandal-section';
        const topicIndex = map[s];
        const centerSection = s === 4;

        for (let c = 0; c < 9; c++) {
            const cell = document.createElement('div');
            cell.className = 'mandal-cell';
            const centerCell = c === 4;

            if (centerSection && centerCell) {
                cell.textContent = mandalData.center;
                cell.classList.add('core');
            } else if (centerSection) {
                cell.textContent = mandalData.topics[map[c]] || '';
                cell.classList.add('topic');
            } else if (centerCell) {
                cell.textContent = mandalData.topics[topicIndex] || '';
                cell.classList.add('topic');
            } else {
                cell.textContent = mandalData.details[topicIndex]?.[map[c]] || '';
            }

            section.appendChild(cell);
        }
        container.appendChild(section);
    }
}

/* 이미지 다운로드 */
function downloadImage() {
    const mandalTable = document.getElementById('final-mandal');
    
    // html2canvas 라이브러리 동적 로드
    if (!window.html2canvas) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
        script.onload = () => {
            captureAndDownload(mandalTable);
        };
        document.head.appendChild(script);
    } else {
        captureAndDownload(mandalTable);
    }
}

function captureAndDownload(element) {
    html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false
    }).then(canvas => {
        const link = document.createElement('a');
        const fileName = `만다라트_${mandalData.center || '플래너'}_${new Date().toISOString().slice(0,10)}.png`;
        link.download = fileName;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }).catch(err => {
        alert('이미지 생성 중 오류가 발생했습니다.');
        console.error(err);
    });
}

/* 동적 폰트 크기 조절 */
function adjustInputFont(input) {
    const length = input.value.length;
    if (length > 20) input.style.fontSize = '10px';
    else if (length > 15) input.style.fontSize = '11px';
    else if (length > 10) input.style.fontSize = '12px';
    else input.style.fontSize = '14px';
}

// 1번 input들
document.querySelectorAll('#step1 textarea').forEach(input => {
    input.addEventListener('input', function() {
        adjustInputFont(this);
    });
});

// 2번 input들은 렌더링 시 적용
const originalSelectTopic = selectTopic;
selectTopic = function(i) {
    originalSelectTopic(i);
    document.querySelectorAll('#detail-grid textarea').forEach(input => {
        input.addEventListener('input', function() {
            adjustInputFont(this);
        });
        adjustInputFont(input);
    });
};

/* 최종본 동적 폰트 크기 */
const originalRenderFinalMandal = renderFinalMandal;
renderFinalMandal = function() {
    originalRenderFinalMandal();
    adjustFinalMandalFonts();
};

function adjustFinalMandalFonts() {
    document.querySelectorAll('.mandal-cell').forEach(cell => {
        const text = cell.textContent;
        const length = text.length;
        
        if (cell.classList.contains('core')) {
            if (length > 20) cell.style.fontSize = '8px';
            else if (length > 15) cell.style.fontSize = '9px';
            else if (length > 10) cell.style.fontSize = '10px';
            else cell.style.fontSize = '11px';
        } else if (cell.classList.contains('topic')) {
            if (length > 20) cell.style.fontSize = '7px';
            else if (length > 15) cell.style.fontSize = '8px';
            else if (length > 10) cell.style.fontSize = '9px';
            else cell.style.fontSize = '10px';
        } else {
            if (length > 30) cell.style.fontSize = '6px';
            else if (length > 20) cell.style.fontSize = '7px';
            else if (length > 15) cell.style.fontSize = '8px';
            else cell.style.fontSize = '10px';
        }
    });
}

/* textarea 세로 중앙 정렬 */
function centerTextarea(textarea) {
    const cell = textarea.parentElement;
    const cellHeight = cell.offsetHeight;
    const textHeight = textarea.scrollHeight;
    const paddingTop = Math.max(0, (cellHeight - textHeight) / 2);
    textarea.style.paddingTop = paddingTop + 'px';
}

document.querySelectorAll('.cell textarea').forEach(textarea => {
    textarea.addEventListener('input', function() {
        centerTextarea(this);
        adjustInputFont(this);
    });
    centerTextarea(textarea);
});

// 윈도우 리사이즈시에도 재조정
window.addEventListener('resize', () => {
    document.querySelectorAll('.cell textarea').forEach(centerTextarea);
});

/* 추천 주제 클릭시 빈 칸에 하나씩 추가 */
function addTopic(topic) {
    // 빈 칸 찾기
    for (let i = 0; i < 8; i++) {
        if (!mandalData.topics[i]) {
            const textarea = document.querySelector(`[data-index="${i}"]`);
            if (textarea) {
                textarea.value = topic;
                mandalData.topics[i] = topic;
            }
            break;
        }
    }
}