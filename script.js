/* script.js */

// 데이터 구조
const mandalData = {
    core: '', 
    topics: Array(8).fill(''), 
    details: Array(8).fill(null).map(() => Array(8).fill(''))
};

let currentView = 'grid'; 
let designPanelOpen = false;
let isGoalSet = false;
let currentModalSection = -1; // 현재 열린 모달 섹션 인덱스
let isModalListView = false; // 모달 내 목록 보기 상태

document.addEventListener('DOMContentLoaded', () => {
    // 시작하기
    document.getElementById('toggle-view').style.display = 'none';
    document.getElementById('toggle-design').style.display = 'none';
    document.getElementById('start-btn').addEventListener('click', startPlanner);
    document.getElementById('main-goal-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            startPlanner();
        }
    });

    // 스크롤 탑 버튼 감지
    window.addEventListener('scroll', () => {
        const topBtn = document.getElementById('scroll-top-btn');
        if (window.scrollY > 150) {
            topBtn.style.display = 'flex';
        } else {
            topBtn.style.display = 'none';
        }
    });
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startPlanner() {
    const goalInput = document.getElementById('main-goal-input').value.trim();
    if (!goalInput) {
        alert('핵심 목표를 입력해주세요!');
        return;
    }
    mandalData.core = goalInput;
    isGoalSet = true;
    
    document.getElementById('goal-step').style.display = 'none';
    document.getElementById('main-content').style.display = 'flex';
    document.getElementById('toggle-view').style.display = 'flex';
    document.getElementById('toggle-design').style.display = 'flex';
    
    renderMandalGrid();
    renderListView(); 
    setupEventListeners();
    
    if (window.innerWidth > 1024) {
        toggleDesignPanel(true);
    }
}

// ========================================
// 글자 크기 자동 조절
// ========================================
function adjustFontSize(textarea) {
    if (!textarea) return;
    const length = textarea.value.length;
    let baseSize = 14; 
    
    if (textarea.classList.contains('core-text')) baseSize = 16;
    else if (textarea.classList.contains('topic-text')) baseSize = 15;
    
    if (window.innerWidth <= 768) baseSize -= 3;

    if (length > 25) textarea.style.fontSize = (baseSize - 4) + 'px';
    else if (length > 15) textarea.style.fontSize = (baseSize - 2) + 'px';
    else textarea.style.fontSize = baseSize + 'px';
}

// ========================================
// 이벤트 리스너 설정
// ========================================
function setupEventListeners() {
    document.getElementById('toggle-view').addEventListener('click', () => {
        currentView = currentView === 'grid' ? 'list' : 'grid';
        toggleView();
    });

    document.getElementById('toggle-design').addEventListener('click', () => {
        toggleDesignPanel();
    });

    document.getElementById('close-design').addEventListener('click', () => {
        toggleDesignPanel(false);
    });

    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    
    document.getElementById('zoom-modal').addEventListener('click', (e) => {
        if (e.target.id === 'zoom-modal') closeModal();
    });

    document.getElementById('modal-view-toggle').addEventListener('click', toggleModalView);

    setupColorListeners();
}

function toggleDesignPanel(forceState) {
    const panel = document.getElementById('design-panel');
    const btn = document.getElementById('toggle-design');
    
    if (forceState !== undefined) {
        designPanelOpen = forceState;
    } else {
        designPanelOpen = !designPanelOpen;
    }

    if (designPanelOpen) {
        panel.classList.add('active'); 
        panel.style.display = 'flex'; 
        btn.classList.add('active');
    } else {
        panel.classList.remove('active');
        if(window.innerWidth > 1024) panel.style.display = 'none';
        btn.classList.remove('active');
    }
}

// ========================================
// 디자인 & 테마 기능
// ========================================
function setupColorListeners() {
    const root = document.documentElement;

    // 1. 글씨 색상
    document.getElementById('color-core-text')?.addEventListener('input', (e) => {
        // root.style.setProperty('--color-white', e.target.value); // 핵심 글씨용 변수 재할당 또는 직접 제어
        // 핵심 셀의 텍스트 색상 직접 변경 (CSS 우선순위 확보)
        document.querySelectorAll('.mandal-cell.core textarea, .modal-cell.core textarea').forEach(el => {
            el.style.color = e.target.value;
        });
    });
    
    document.getElementById('color-topic-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.topic textarea, .modal-cell.topic textarea').forEach(el => {
            el.style.color = e.target.value;
        });
    });

    document.getElementById('color-detail-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic) textarea, .modal-cell:not(.core):not(.topic) textarea').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    // 2. 배경 색상
    document.getElementById('color-core')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.core, .modal-cell.core').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });
    
    document.getElementById('color-topic')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.topic, .modal-cell.topic').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });
    // [복구] 세부 배경
    document.getElementById('color-detail')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic), .modal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });

    // 3. 테두리 및 구분선
    // 테두리
    document.getElementById('color-border')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section, .modal-grid').forEach(section => {
            section.style.borderColor = e.target.value;
        });
    });

    // 구분선 (섹션 배경색)
    document.getElementById('color-divider')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section, .modal-grid').forEach(section => {
            section.style.background = e.target.value;
        });
    });
    // 4. 모양 설정
    document.getElementById('border-radius')?.addEventListener('input', (e) => {
        const val = e.target.value + 'px';
        document.getElementById('radius-value').textContent = val;
        // 모든 셀과 섹션에 적용
        document.querySelectorAll('.mandal-cell, .mandal-section, .modal-cell, .modal-grid').forEach(el => {
            el.style.borderRadius = val;
        });
        // 셀 둥글기 (약간 작게)
        document.querySelectorAll('.mandal-cell').forEach(cell => {
            cell.style.borderRadius = Math.max(0, e.target.value - 2) + 'px';
        });
    });

    document.getElementById('cell-gap')?.addEventListener('input', (e) => {
        const val = e.target.value + 'px';
        document.getElementById('gap-value').textContent = val;
        document.getElementById('mandal-grid').style.gap = val;
    });
}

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
        // Input 값 업데이트 (안전하게 처리)
        const setVal = (id, val) => { const el = document.getElementById(id); if(el) el.value = val; };

        setVal("color-core-text", t.coreText);
        setVal("color-topic-text", t.topicText);
        setVal("color-detail-text", t.detailText);
        setVal("color-core", t.core);
        setVal("color-topic", t.topic);
        setVal("color-border", t.border);
        setVal("color-divider", t.divider);
        setVal("color-detail", t.detail);

        // 실제 DOM 적용
        const applyStyle = (selector, prop, val) => {
            document.querySelectorAll(selector).forEach(el => el.style[prop] = val);
        };

        applyStyle(".mandal-cell.core, .modal-cell.core", "backgroundColor", t.core);
        applyStyle(".mandal-cell.core textarea, .modal-cell.core textarea", "color", t.coreText);
        
        applyStyle(".mandal-cell.topic, .modal-cell.topic", "backgroundColor", t.topic);
        applyStyle(".mandal-cell.topic textarea, .modal-cell.topic textarea", "color", t.topicText);

        // 섹션 테두리 & 구분선
        document.querySelectorAll(".mandal-section, .modal-grid").forEach(section => {
            section.style.borderColor = t.border;
            section.style.background = t.divider;
        });

        applyStyle(".mandal-cell:not(.core):not(.topic), .modal-cell:not(.core):not(.topic)", "backgroundColor", t.detail);
        applyStyle(".mandal-cell:not(.core):not(.topic) textarea, .modal-cell:not(.core):not(.topic) textarea", "color", t.detailText);
    }
}

// ========================================
// 81칸 만다라트 그리드 렌더링
// ========================================
function renderMandalGrid() {
    const grid = document.getElementById('mandal-grid');
    grid.innerHTML = '';
    const sectionMap = [[0, 1, 2], [3, 4, 5], [6, 7, 8]];

    sectionMap.forEach((row) => {
        row.forEach((sectionIdx) => {
            const section = createSection(sectionIdx);
            grid.appendChild(section);
        });
    });
}

function createSection(sectionIdx) {
    const section = document.createElement('div');
    section.className = 'mandal-section';
    section.dataset.section = sectionIdx;

    const zoomIcon = document.createElement('div');
    zoomIcon.className = 'zoom-icon';
    zoomIcon.innerHTML = '🔍'; 
    zoomIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(sectionIdx);
    });
    section.appendChild(zoomIcon);

    if (sectionIdx === 4) createCenterSection(section);
    else createTopicSection(section, sectionIdx);

    return section;
}

function createCenterSection(section) {
    const positions = [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];
    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            cell.className = 'mandal-cell core';
            const ta = createTextarea(mandalData.core, 'core-text', (val) => {
                mandalData.core = val;
                updateAllViews();
            });
            ta.dataset.id = 'core'; // 식별자
            cell.appendChild(ta);
        } else {
            const topicIdx = getTopicIndexFromCenter(row, col);
            cell.className = 'mandal-cell topic';
            const ta = createTextarea(mandalData.topics[topicIdx], 'topic-text', (val) => {
                mandalData.topics[topicIdx] = val;
                updateAllViews();
            });
            ta.dataset.id = `topic-${topicIdx}`; // 식별자
            cell.appendChild(ta);
        }
        section.appendChild(cell);
    });
}

function createTopicSection(section, sectionIdx) {
    const topicIdx = getSectionToTopicMap(sectionIdx);
    const positions = [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];

    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            cell.className = 'mandal-cell topic';
            const ta = createTextarea(mandalData.topics[topicIdx], 'topic-text', (val) => {
                mandalData.topics[topicIdx] = val;
                updateAllViews();
            });
            ta.dataset.id = `topic-${topicIdx}`; // 식별자 (중앙과 공유)
            cell.appendChild(ta);
        } else {
            const detailIdx = getDetailIndexFromPosition(row, col);
            cell.className = 'mandal-cell';
            const ta = createTextarea(mandalData.details[topicIdx][detailIdx], 'detail-text', (val) => {
                mandalData.details[topicIdx][detailIdx] = val;
                updateAllViews(); 
            });
            ta.dataset.id = `detail-${topicIdx}-${detailIdx}`; // 식별자
            cell.appendChild(ta);
        }
        section.appendChild(cell);
    });
}

function createTextarea(value, typeClass, onInput) {
    const textarea = document.createElement('textarea');
    textarea.value = value || '';
    textarea.classList.add(typeClass);
    textarea.setAttribute('maxlength', '35');
    
    setTimeout(() => adjustFontSize(textarea), 0);
    
    textarea.addEventListener('input', (e) => {
        adjustFontSize(e.target);
        onInput(e.target.value);
    });
    return textarea;
}

// ========================================
// 데이터 동기화 (핵심 수정 부분)
// ========================================
function updateAllViews() {
    // 1. 메인 그리드 업데이트 (활성 요소 제외하고 값만 변경)
    const activeEl = document.activeElement;

    // 핵심 목표 동기화
    document.querySelectorAll('[data-id="core"]').forEach(el => {
        if (el !== activeEl) { el.value = mandalData.core; adjustFontSize(el); }
    });

    // 주제 동기화
    mandalData.topics.forEach((topic, idx) => {
        document.querySelectorAll(`[data-id="topic-${idx}"]`).forEach(el => {
            if (el !== activeEl) { el.value = topic; adjustFontSize(el); }
        });
    });

    // 세부 계획 동기화
    mandalData.details.forEach((topicDetails, tIdx) => {
        topicDetails.forEach((detail, dIdx) => {
            document.querySelectorAll(`[data-id="detail-${tIdx}-${dIdx}"]`).forEach(el => {
                if (el !== activeEl) { el.value = detail; adjustFontSize(el); }
            });
        });
    });

    // 2. 모달 동기화 (재생성 금지 - 값만 주입)
    if (document.getElementById('zoom-modal').classList.contains('active')) {
        // 모달이 열려있으면 DOM을 새로 그리지 않고(renderModalContent 호출 X),
        // 현재 열린 모달의 인풋들에 값을 넣어줍니다.
        // 이를 위해 모달 인풋들에도 식별 가능한 data-id가 필요합니다.
        syncModalInputs(activeEl);
    }
    
    // 3. 목록 뷰 동기화
    syncListView(activeEl);
}

// 목록 뷰 동기화 (커서 튐 방지)
function syncListView(activeEl) {
    const listCoreInput = document.getElementById('list-core-input');
    if (listCoreInput && listCoreInput !== activeEl) {
        listCoreInput.value = mandalData.core;
    }
    
    document.querySelectorAll('.list-topic-input').forEach(input => {
        if (input !== activeEl) {
            const idx = parseInt(input.dataset.topicIdx);
            input.value = mandalData.topics[idx] || '';
        }
    });
    
    document.querySelectorAll('.list-detail input').forEach(input => {
        if (input !== activeEl) {
            const topicIdx = parseInt(input.dataset.topicIdx);
            const detailIdx = parseInt(input.dataset.detailIdx);
            input.value = mandalData.details[topicIdx]?.[detailIdx] || '';
        }
    });
}

// 모달 내부 값 주입 (커서 튐 방지)
function syncModalInputs(activeEl) {
    // 핵심
    const coreInput = document.querySelector('.modal-cell [data-modal-id="core"]');
    if (coreInput && coreInput !== activeEl) {
        coreInput.value = mandalData.core; adjustFontSize(coreInput);
    }

    // 주제
    mandalData.topics.forEach((val, idx) => {
        const input = document.querySelector(`.modal-cell [data-modal-id="topic-${idx}"]`);
        if(input && input !== activeEl) {
            input.value = val; adjustFontSize(input);
        }
    });

    // 세부 (현재 모달 섹션에 해당하는 것만)
    if (currentModalSection !== 4 && currentModalSection !== -1) {
        const tIdx = getSectionToTopicMap(currentModalSection);
        mandalData.details[tIdx].forEach((val, dIdx) => {
            const input = document.querySelector(`.modal-cell [data-modal-id="detail-${tIdx}-${dIdx}"]`);
            if(input && input !== activeEl) {
                input.value = val; adjustFontSize(input);
            }
        });
    }
}


// ========================================
// 위치 매핑
// ========================================
function getTopicIndexFromCenter(row, col) {
    const map = [[0, 1, 2], [3, -1, 4], [5, 6, 7]];
    return map[row][col];
}
function getSectionToTopicMap(sectionIdx) {
    const map = [0, 1, 2, 3, -1, 4, 5, 6, 7];
    return map[sectionIdx];
}
function getDetailIndexFromPosition(row, col) {
    const map = [[0, 1, 2], [3, -1, 4], [5, 6, 7]];
    return map[row][col];
}

// ========================================
// 모달 (확대 보기 & 목록 보기)
// ========================================
function openModal(sectionIdx) {
    currentModalSection = sectionIdx;
    isModalListView = false; 
    
    const modal = document.getElementById('zoom-modal');
    document.getElementById('modal-view-toggle').textContent = '≣ 목록 보기';
    document.getElementById('modal-grid').style.display = 'grid';
    document.getElementById('modal-list').style.display = 'none';

    renderModalContent(); // 모달 처음 열 때만 렌더링
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; 
}

function closeModal() {
    document.getElementById('zoom-modal').classList.remove('active');
    document.body.style.overflow = '';
}

function toggleModalView() {
    isModalListView = !isModalListView;
    const btn = document.getElementById('modal-view-toggle');
    const grid = document.getElementById('modal-grid');
    const list = document.getElementById('modal-list');

    if (isModalListView) {
        btn.textContent = '▦ 그리드 보기';
        grid.style.display = 'none';
        list.style.display = 'flex';
    } else {
        btn.textContent = '≣ 목록 보기';
        grid.style.display = 'grid';
        list.style.display = 'none';
    }
    renderModalContent(); 
}

function renderModalContent() {
    const grid = document.getElementById('modal-grid');
    const list = document.getElementById('modal-list');
    const title = document.getElementById('modal-title');
    
    grid.innerHTML = '';
    list.innerHTML = '';

    if (currentModalSection === 4) {
        title.textContent = '핵심 목표 & 주제';
        if (isModalListView) renderModalListCenter(list);
        else renderModalGridCenter(grid);
    } 
    else {
        const topicIdx = getSectionToTopicMap(currentModalSection);
        title.textContent = mandalData.topics[topicIdx] || `주제 ${topicIdx + 1}`;
        if (isModalListView) renderModalListTopic(list, topicIdx);
        else renderModalGridTopic(grid, topicIdx);
    }
}

// 모달 그리드 - 중앙
function renderModalGridCenter(container) {
    const positions = [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];
    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;
        
        if (isCenter) {
            cell.className = 'modal-cell core';
            const ta = createTextarea(mandalData.core, 'core-text', val => { mandalData.core = val; updateAllViews(); });
            ta.dataset.modalId = 'core';
            cell.appendChild(ta);
        } else {
            const topicIdx = getTopicIndexFromCenter(row, col);
            cell.className = 'modal-cell topic';
            const ta = createTextarea(mandalData.topics[topicIdx], 'topic-text', val => { mandalData.topics[topicIdx] = val; updateAllViews(); });
            ta.dataset.modalId = `topic-${topicIdx}`;
            cell.appendChild(ta);
        }
        container.appendChild(cell);
    });
}

// 모달 그리드 - 주제
function renderModalGridTopic(container, topicIdx) {
    const positions = [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];
    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            cell.className = 'modal-cell topic';
            const ta = createTextarea(mandalData.topics[topicIdx], 'topic-text', val => { mandalData.topics[topicIdx] = val; updateAllViews(); });
            ta.dataset.modalId = `topic-${topicIdx}`;
            cell.appendChild(ta);
        } else {
            const detailIdx = getDetailIndexFromPosition(row, col);
            cell.className = 'modal-cell';
            const ta = createTextarea(mandalData.details[topicIdx][detailIdx], 'detail-text', val => { mandalData.details[topicIdx][detailIdx] = val; updateAllViews(); });
            ta.dataset.modalId = `detail-${topicIdx}-${detailIdx}`;
            cell.appendChild(ta);
        }
        container.appendChild(cell);
    });
}

// 모달 리스트 (생략된 부분 복구 필요시 사용, 여기선 기능 유지)
function renderModalListCenter(container) {
    createListItem(container, '핵심 목표', mandalData.core, (val) => { mandalData.core = val; updateAllViews(); }, true);
    mandalData.topics.forEach((t, i) => {
        createListItem(container, `주제 ${i+1}`, t, (val) => { mandalData.topics[i] = val; updateAllViews(); });
    });
}

function renderModalListTopic(container, topicIdx) {
    createListItem(container, '현재 주제', mandalData.topics[topicIdx], (val) => { mandalData.topics[topicIdx] = val; updateAllViews(); }, true);
    mandalData.details[topicIdx].forEach((d, i) => {
        createListItem(container, `세부 ${i+1}`, d, (val) => { mandalData.details[topicIdx][i] = val; updateAllViews(); });
    });
}

function createListItem(container, labelText, value, onInput, isHighlight = false) {
    const item = document.createElement('div');
    item.className = 'modal-list-item';
    
    const num = document.createElement('div');
    num.className = 'modal-list-num';
    num.textContent = labelText.includes('주제') || labelText.includes('세부') ? labelText.split(' ')[1] : '★';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value || '';
    input.className = 'modal-list-input';
    input.placeholder = labelText;
    if (isHighlight) input.classList.add('center-topic');
    
    input.addEventListener('input', (e) => onInput(e.target.value));
    
    item.appendChild(num);
    item.appendChild(input);
    container.appendChild(item);
}

// 이미지 저장
function downloadImage() {
    const container = document.getElementById('mandal-container');
    html2canvas(container, { scale: 2, backgroundColor: '#ffffff' }).then(canvas => {
        const link = document.createElement('a');
        link.download = `만다라트_${mandalData.core}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
}

function renderListView() {
    const listContent = document.getElementById('list-content');
    if (!listContent) return;
    
    listContent.innerHTML = '';

    // 핵심 목표
    const coreDiv = document.createElement('div');
    coreDiv.className = 'list-core';
    coreDiv.innerHTML = `
        <div class="list-core-label">핵심 목표</div>
        <input type="text" value="${mandalData.core}" maxlength="35" id="list-core-input">
    `;
    listContent.appendChild(coreDiv);

    const coreInput = document.getElementById('list-core-input');
    if (coreInput) {
        coreInput.addEventListener('input', (e) => {
            mandalData.core = e.target.value;
            updateAllViews();
        });
    }

    // 8개 주제 섹션
    mandalData.topics.forEach((topic, topicIdx) => {
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'list-section';

        const topicDiv = document.createElement('div');
        topicDiv.className = 'list-topic';
        topicDiv.innerHTML = `
            <div class="list-topic-label">주제 ${topicIdx + 1}</div>
            <input type="text" value="${topic || ''}" maxlength="35" class="list-topic-input" data-topic-idx="${topicIdx}">
        `;
        sectionDiv.appendChild(topicDiv);

        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'list-details';
        
        mandalData.details[topicIdx].forEach((detail, detailIdx) => {
            const detailDiv = document.createElement('div');
            detailDiv.className = 'list-detail';
            detailDiv.innerHTML = `
                <div class="list-detail-number">${detailIdx + 1}</div>
                <input type="text" value="${detail || ''}" maxlength="35" data-topic-idx="${topicIdx}" data-detail-idx="${detailIdx}">
            `;
            detailsDiv.appendChild(detailDiv);
        });

        sectionDiv.appendChild(detailsDiv);
        listContent.appendChild(sectionDiv);
    });

    // 이벤트 리스너
    document.querySelectorAll('.list-topic-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const idx = parseInt(e.target.dataset.topicIdx);
            mandalData.topics[idx] = e.target.value;
            updateAllViews();
        });
    });

    document.querySelectorAll('.list-detail input').forEach(input => {
        input.addEventListener('input', (e) => {
            const topicIdx = parseInt(e.target.dataset.topicIdx);
            const detailIdx = parseInt(e.target.dataset.detailIdx);
            mandalData.details[topicIdx][detailIdx] = e.target.value;
            updateAllViews();
        });
    });
}

function resetStyle() {
    // 테마 리셋
    applyTheme('pink');
    
    // CSS 변수 리셋
    document.documentElement.style.setProperty('--color-text', '#333');
    
    // 색상 인풋 리셋
    document.getElementById('color-core-text').value = '#ffffff';
    document.getElementById('color-topic-text').value = '#ff6b9d';
    document.getElementById('color-detail-text').value = '#333333';
    document.getElementById('color-core').value = '#ff9a9e';
    document.getElementById('color-topic').value = '#fff0f5';
    
    // 모양 설정 리셋
    document.getElementById('border-radius').value = '0';
    document.getElementById('radius-value').textContent = '0px';
    document.getElementById('cell-gap').value = '4';
    document.getElementById('gap-value').textContent = '4px';
    
    // 스타일 적용
    document.querySelectorAll('.mandal-cell, .mandal-section, .modal-cell, .modal-grid').forEach(el => {
        el.style.borderRadius = '0px';
    });
    document.getElementById('mandal-grid').style.gap = '4px';
    
    // 텍스트 색상 리셋
    document.querySelectorAll('.mandal-cell.core textarea, .modal-cell.core textarea').forEach(el => {
        el.style.color = '#ffffff';
    });
    document.querySelectorAll('.mandal-cell.topic textarea, .modal-cell.topic textarea').forEach(el => {
        el.style.color = '#ff6b9d';
    });
}
function toggleView() {
    const grid = document.getElementById('mandal-container');
    const list = document.getElementById('list-view');
    const btn = document.getElementById('toggle-view');
    
    if (currentView === 'list') {
        grid.style.display = 'none';
        list.style.display = 'block';
        btn.classList.add('active');
    } else {
        grid.style.display = 'flex'; 
        list.style.display = 'none';
        btn.classList.remove('active');
    }
}