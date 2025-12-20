const mandalData = {
    center: '2026',
    topics: Array(8).fill(''),
    details: Array(8).fill(null).map(() => Array(8).fill(''))
};

let currentTopicIndex = 0;
let isStep0Complete = true; // 기본값 "2026"이 있으므로 처음부터 활성화

// Step 0 완료 여부 확인
function checkStep0Complete() {
    const mainGoal = document.getElementById('main-goal').value.trim();
    return mainGoal.length > 0;
}

// 단계 표시기 클릭 핸들러
function handleStepClick(stepNumber) {
    // Step 0 완료되지 않았으면 이동 불가
    if (!isStep0Complete && stepNumber > 0) {
        alert('핵심 목표를 먼저 입력해주세요!');
        return;
    }
    
    // 각 단계로 이동
    switch(stepNumber) {
        case 0:
            goToStep0();
            break;
        case 1:
            goToStep1();
            break;
        case 2:
            goToStep2();
            break;
        case 3:
            goToStep3();
            break;
    }
}

// 단계 표시기 활성화 상태 업데이트
function updateStepIndicators() {
    const indicators = document.querySelectorAll('.step-indicator .step');
    indicators.forEach((indicator, index) => {
        if (isStep0Complete || index === 0) {
            indicator.classList.add('clickable');
            indicator.style.cursor = 'pointer';
            indicator.style.opacity = '1';
        } else {
            indicator.classList.remove('clickable');
            indicator.style.cursor = 'not-allowed';
            indicator.style.opacity = '0.5';
        }
    });
}


function showStep(step) {
    document.querySelectorAll('.step-view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.step').forEach(v => v.classList.remove('active'));
    document.getElementById(`step${step}`).classList.add('active');
    document.getElementById(`step${step}-indicator`).classList.add('active');
}

function goToStep0() { 
    showStep(0); 
}

function goToStep1() { 
    // step0에서 입력한 핵심 목표를 mandalData에 저장
    const mainGoal = document.getElementById('main-goal').value.trim() || '2026';
    mandalData.center = mainGoal;
    
    // Step 0 완료 플래그 설정
    isStep0Complete = true;
    updateStepIndicators();
    
    // step1의 중앙 디스플레이 업데이트
    document.getElementById('center-goal-display').textContent = mainGoal;
    showStep(1); 
}

function goToStep2() {
    showStep(2);
    renderTopicButtons();
    selectTopic(0);
}

function goToStep3() {
    showStep(3);
    renderFinalMandal();
    applyCurrentColors();
}

// 현재 선택된 색상들을 다시 적용
function applyCurrentColors() {
    const coreText = document.getElementById('color-core-text')?.value;
    const topicText = document.getElementById('color-topic-text')?.value;
    const detailText = document.getElementById('color-detail-text')?.value;
    const core = document.getElementById('color-core')?.value;
    const topic = document.getElementById('color-topic')?.value;
    const border = document.getElementById('color-border')?.value;
    const divider = document.getElementById('color-divider')?.value;
    const detail = document.getElementById('color-detail')?.value;
    const radius = document.getElementById('border-radius')?.value;
    const gap = document.getElementById('cell-gap')?.value;
    
    if (coreText) {
        document.querySelectorAll('.mandal-cell.core').forEach(cell => {
            cell.style.color = coreText;
        });
    }
    
    if (topicText) {
        document.querySelectorAll('.mandal-cell.topic').forEach(cell => {
            cell.style.color = topicText;
        });
    }
    
    if (detailText) {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.color = detailText;
        });
    }
    
    if (core) {
        document.querySelectorAll('.mandal-cell.core').forEach(cell => {
            cell.style.backgroundColor = core;
        });
    }
    
    if (topic) {
        document.querySelectorAll('.mandal-cell.topic').forEach(cell => {
            cell.style.backgroundColor = topic;
        });
    }
    
    if (border) {
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.borderColor = border;
        });
    }
    
    if (divider) {
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.background = divider;
        });
    }
    
    if (detail) {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.backgroundColor = detail;
        });
    }
    
    if (radius) {
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.borderRadius = radius + 'px';
        });
    }
    
    if (gap) {
        document.getElementById('final-mandal').style.gap = gap + 'px';
    }
}

/* STEP 1 - 주제 입력 */
document.querySelectorAll('#step1 textarea').forEach(input => {
    input.addEventListener('input', e => {
        const idx = e.target.dataset.index;
        mandalData.topics[idx] = e.target.value;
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

/* 스타일 커스터마이징 */
document.addEventListener('DOMContentLoaded', () => {
    // 글씨 색상 변경
    document.getElementById('color-core-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.core').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    document.getElementById('color-topic-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.topic').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    document.getElementById('color-detail-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    // 배경 색상 변경
    document.getElementById('color-core')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.core').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });

    document.getElementById('color-topic')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.topic').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });

    document.getElementById('color-border')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.borderColor = e.target.value;
        });
    });

    // 모서리 둥글기
    document.getElementById('border-radius')?.addEventListener('input', (e) => {
        const value = e.target.value + 'px';
        document.getElementById('radius-value').textContent = value;
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.borderRadius = value;
        });
    });

    // 셀 간격
    document.getElementById('cell-gap')?.addEventListener('input', (e) => {
        const value = e.target.value + 'px';
        document.getElementById('gap-value').textContent = value;
        document.getElementById('final-mandal').style.gap = value;
    });
});

// 스타일 초기화
function resetStyle() {
    document.getElementById("color-core-text").value = "#ffffff";
    document.getElementById("color-topic-text").value = "#ff6b9d";
    document.getElementById("color-detail-text").value = "#666666";
    document.getElementById("color-core").value = "#ff9a9e";
    document.getElementById("color-topic").value = "#fff0f5";
    document.getElementById("color-border").value = "#ff9a9e";
    document.getElementById("color-divider").value = "#ffd1dc";
    document.getElementById("color-detail").value = "#ffffff";
    document.getElementById("border-radius").value = "0";
    document.getElementById("cell-gap").value = "4";
    
    document.querySelectorAll(".mandal-cell.core").forEach(cell => {
        cell.style.backgroundColor = "#ff9a9e";
        cell.style.color = "#ffffff";
    });
    document.querySelectorAll(".mandal-cell.topic").forEach(cell => {
        cell.style.backgroundColor = "#fff0f5";
        cell.style.color = "#ff6b9d";
    });
    document.querySelectorAll(".mandal-cell:not(.core):not(.topic)").forEach(cell => {
        cell.style.backgroundColor = "#ffffff";
        cell.style.color = "#666666";
    });
    document.querySelectorAll(".mandal-section").forEach(section => {
        section.style.borderColor = "#ff9a9e";
        section.style.background = "#ffd1dc";
        section.style.borderRadius = "0px";
    });
    document.getElementById("final-mandal").style.gap = "4px";
    document.getElementById("radius-value").textContent = "0px";
    document.getElementById("gap-value").textContent = "4px";
}

/* 세부계획 색상 변경 */
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('color-detail')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });
});


/* 구분선 색상 변경 */
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('color-divider')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section').forEach(section => {
            section.style.background = e.target.value;
        });
    });
});
/* 테마 프리셋 - 10개 테마 */
function applyTheme(theme) {
    const themes = {
        "pink": { core: "#ff9a9e", topic: "#fff0f5", border: "#ff9a9e", detail: "#ffffff", divider: "#ffd1dc", coreText: "#ffffff", topicText: "#ff6b9d", detailText: "#666666" },
        "matcha": { core: "#88b04b", topic: "#d4edda", border: "#88b04b", detail: "#f1f8f4", divider: "#c8e6c9", coreText: "#ffffff", topicText: "#6b8e3f", detailText: "#666666" },
        "blue": { core: "#4a90e2", topic: "#d6e9f8", border: "#4a90e2", detail: "#f0f7ff", divider: "#bbdefb", coreText: "#ffffff", topicText: "#3d7ac7", detailText: "#666666" },
        "rainbow": { core: "#ff6b9d", topic: "#ffd93d", border: "#6bcf7f", detail: "#b4a7d6", divider: "#ffb3d9", coreText: "#ffffff", topicText: "#d4a017", detailText: "#ffffff" },
        "pastel": { core: "#ffb3ba", topic: "#bae1ff", border: "#ffdfba", detail: "#ffffba", divider: "#ffd4d4", coreText: "#ff6b9d", topicText: "#4a90e2", detailText: "#666666" },
        "purple": { core: "#9b59b6", topic: "#e8daef", border: "#9b59b6", detail: "#f4ecf7", divider: "#d7bde2", coreText: "#ffffff", topicText: "#7d3c98", detailText: "#666666" },
        "sunset": { core: "#ff7675", topic: "#fab1a0", border: "#ff7675", detail: "#ffeaa7", divider: "#ffcccc", coreText: "#ffffff", topicText: "#d63031", detailText: "#666666" },
        "ocean": { core: "#00b894", topic: "#81ecec", border: "#00b894", detail: "#dfe6e9", divider: "#74b9ff", coreText: "#ffffff", topicText: "#00896a", detailText: "#666666" },
        "mono": { core: "#2d3436", topic: "#dfe6e9", border: "#636e72", detail: "#f5f6fa", divider: "#b2bec3", coreText: "#ffffff", topicText: "#2d3436", detailText: "#2d3436" },
        "honey": { core: "#fdcb6e", topic: "#ffeaa7", border: "#fdcb6e", detail: "#fff9e6", divider: "#ffe0a3", coreText: "#8b6914", topicText: "#b89730", detailText: "#666666" }
    };
    
    const t = themes[theme];
    if (t) {
        document.getElementById("color-core-text").value = t.coreText;
        document.getElementById("color-topic-text").value = t.topicText;
        document.getElementById("color-detail-text").value = t.detailText;
        document.getElementById("color-core").value = t.core;
        document.getElementById("color-topic").value = t.topic;
        document.getElementById("color-border").value = t.border;
        document.getElementById("color-divider").value = t.divider;
        document.getElementById("color-detail").value = t.detail;
        
        document.querySelectorAll(".mandal-cell.core").forEach(cell => {
            cell.style.backgroundColor = t.core;
            cell.style.color = t.coreText;
        });
        document.querySelectorAll(".mandal-cell.topic").forEach(cell => {
            cell.style.backgroundColor = t.topic;
            cell.style.color = t.topicText;
        });
        document.querySelectorAll(".mandal-section").forEach(section => {
            section.style.borderColor = t.border;
            section.style.background = t.divider;
        });
        document.querySelectorAll(".mandal-cell:not(.core):not(.topic)").forEach(cell => {
            cell.style.backgroundColor = t.detail;
            cell.style.color = t.detailText;
        });
    }
}

/* 모서리 둥글기 적용시 셀도 둥글게 */
document.getElementById('border-radius')?.addEventListener('input', (e) => {
    const value = e.target.value + 'px';
    document.getElementById('radius-value').textContent = value;
    document.querySelectorAll('.mandal-section').forEach(section => {
        section.style.borderRadius = value;
    });
    document.querySelectorAll('.mandal-cell').forEach(cell => {
        cell.style.borderRadius = Math.max(0, e.target.value - 2) + 'px';
    });
});
/* STEP 2 - 주제 목록 렌더링 (빈 주제도 번호 표시, 수정 가능) */
function renderTopicButtons() {
    const list = document.getElementById('topic-list');
    list.innerHTML = '';
    
    for (let i = 0; i < 8; i++) {
        const item = document.createElement('div');
        item.className = 'topic-item';
        if (mandalData.topics[i]) {
            item.classList.add('filled');
        }
        
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'topic-input';
        input.value = mandalData.topics[i] || '';
        input.placeholder = `주제 ${i + 1}`;
        input.dataset.index = i;
        
        input.addEventListener('input', (e) => {
            mandalData.topics[i] = e.target.value;
            if (e.target.value) {
                item.classList.add('filled');
            } else {
                item.classList.remove('filled');
            }
        });
        
        input.addEventListener('click', () => selectTopic(i));
        
        item.appendChild(input);
        list.appendChild(item);
    }
}

// 페이지 로드 시 단계 표시기 클릭 이벤트 및 초기 상태 설정
document.addEventListener('DOMContentLoaded', () => {
    // 단계 표시기 클릭 이벤트 등록
    document.getElementById('step0-indicator').addEventListener('click', () => handleStepClick(0));
    document.getElementById('step1-indicator').addEventListener('click', () => handleStepClick(1));
    document.getElementById('step2-indicator').addEventListener('click', () => handleStepClick(2));
    document.getElementById('step3-indicator').addEventListener('click', () => handleStepClick(3));
    
    // 초기 상태 업데이트
    updateStepIndicators();
});