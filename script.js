// 데이터 구조: 9x9 = 81칸
const mandalData = {
    core: '', // 중앙 핵심 목표
    topics: Array(8).fill(''), // 중앙 8개 주제
    details: Array(8).fill(null).map(() => Array(8).fill('')) // 각 주제별 8개 세부 계획
};

let currentView = 'grid'; // 'grid' or 'list'
let designPanelOpen = window.innerWidth > 1024; // 데스크톱은 기본 열림
let isGoalSet = false; // 핵심 목표 설정 여부

// ========================================
// 초기화
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // 시작 버튼 클릭
    document.getElementById('start-btn').addEventListener('click', startPlanner);
    
    // 엔터키로도 시작 가능
    document.getElementById('main-goal-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            startPlanner();
        }
    });
});

function startPlanner() {
    const goalInput = document.getElementById('main-goal-input').value.trim();
    
    if (!goalInput) {
        alert('핵심 목표를 입력해주세요!');
        return;
    }
    
    // 핵심 목표 저장
    mandalData.core = goalInput;
    isGoalSet = true;
    
    // 페이지 전환
    document.getElementById('goal-step').style.display = 'none';
    document.getElementById('main-content').style.display = 'flex';
    document.getElementById('toggle-view').style.display = 'flex';
    document.getElementById('toggle-design').style.display = 'flex';
    
    // 메인 페이지 렌더링
    renderMandalGrid();
    renderListView();
    setupEventListeners();
    
    const isMobile = window.innerWidth <= 1024;
    const panel = document.getElementById('design-panel');
    
    if (isMobile) {
        // 모바일: 기본 숨김 (active 클래스 없음)
        designPanelOpen = false;
        panel.classList.remove('active');
        panel.style.display = 'block'; // display는 block으로 유지
    } else {
        // 데스크톱: 기본 표시
        designPanelOpen = true;
        panel.style.display = 'flex';
        document.getElementById('toggle-design').classList.add('active');
    }
}

// ========================================
// 이벤트 리스너 설정
// ========================================
function setupEventListeners() {
    // 뷰 전환 버튼
    document.getElementById('toggle-view').addEventListener('click', () => {
        currentView = currentView === 'grid' ? 'list' : 'grid';
        toggleView();
    });

    // 디자인 패널 토글
    document.getElementById('toggle-design').addEventListener('click', () => {
        const panel = document.getElementById('design-panel');
        const btn = document.getElementById('toggle-design');
        const isMobile = window.innerWidth <= 1024;
        
        console.log('Toggle clicked, isMobile:', isMobile); // 디버깅
        
        if (isMobile) {
            // 모바일/태블릿: active 클래스로 토글
            const isActive = panel.classList.contains('active');
            console.log('Current active state:', isActive); // 디버깅
            
            if (isActive) {
                panel.classList.remove('active');
                btn.classList.remove('active');
                // 그리드 원래 크기로
                document.getElementById('mandal-container').style.transform = 'scale(1)';
            } else {
                panel.classList.add('active');
                btn.classList.add('active');
                // 그리드 축소
                const container = document.getElementById('mandal-container');
                if (container) {
                    container.style.transform = 'scale(0.85)';
                    container.style.transformOrigin = 'top center';
                    container.style.transition = 'transform 0.3s ease';
                }
            }
        } else {
            // 데스크톱: display로 토글
            designPanelOpen = !designPanelOpen;
            if (designPanelOpen) {
                panel.style.display = 'flex';
                btn.classList.add('active');
            } else {
                panel.style.display = 'none';
                btn.classList.remove('active');
            }
        }
    });

    document.getElementById('close-design').addEventListener('click', () => {
        const panel = document.getElementById('design-panel');
        const btn = document.getElementById('toggle-design');
        const isMobile = window.innerWidth <= 1024;
        
        if (isMobile) {
            panel.classList.remove('active');
            // 그리드 원래 크기로
            document.getElementById('mandal-container').style.transform = 'scale(1)';
        } else {
            designPanelOpen = false;
            panel.style.display = 'none';
        }
        btn.classList.remove('active');
    });

    // 모달 외부 클릭 시 닫기
    document.getElementById('zoom-modal').addEventListener('click', (e) => {
        if (e.target.id === 'zoom-modal') {
            closeModal();
        }
    });

    // 색상 변경 리스너
    setupColorListeners();
}

// ========================================
// 81칸 만다라트 그리드 렌더링
// ========================================
function renderMandalGrid() {
    const grid = document.getElementById('mandal-grid');
    grid.innerHTML = '';

    // 섹션 위치 맵 (0-8)
    const sectionMap = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8]
    ];

    sectionMap.forEach((row, rowIdx) => {
        row.forEach((sectionIdx, colIdx) => {
            const section = createSection(sectionIdx, rowIdx, colIdx);
            grid.appendChild(section);
        });
    });
}

function createSection(sectionIdx, rowIdx, colIdx) {
    const section = document.createElement('div');
    section.className = 'mandal-section';
    section.dataset.section = sectionIdx;

    // 돋보기 아이콘 추가
    const zoomIcon = document.createElement('div');
    zoomIcon.className = 'zoom-icon';
    zoomIcon.innerHTML = '🔍';
    zoomIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(sectionIdx);
    });
    section.appendChild(zoomIcon);

    // 중앙 섹션 (4)
    if (sectionIdx === 4) {
        createCenterSection(section);
    } else {
        createTopicSection(section, sectionIdx);
    }

    return section;
}

// 중앙 섹션 (핵심 목표 + 8개 주제)
function createCenterSection(section) {
    const positions = [
        [0, 0], [0, 1], [0, 2],
        [1, 0], [1, 1], [1, 2],
        [2, 0], [2, 1], [2, 2]
    ];

    positions.forEach(([row, col], idx) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            // 핵심 목표 (중앙)
            cell.className = 'mandal-cell core';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.core;
            textarea.setAttribute('maxlength', '35');
            textarea.addEventListener('input', (e) => {
                mandalData.core = e.target.value;
                syncListView();
            });
            cell.appendChild(textarea);
        } else {
            // 8개 주제
            const topicIdx = getTopicIndexFromCenter(row, col);
            cell.className = 'mandal-cell topic';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.topics[topicIdx] || '';
            textarea.setAttribute('maxlength', '35');
            textarea.dataset.topic = topicIdx;
            textarea.addEventListener('input', (e) => {
                mandalData.topics[topicIdx] = e.target.value;
                syncTopicCells(topicIdx, e.target.value);
                syncListView();
            });
            cell.appendChild(textarea);
        }

        section.appendChild(cell);
    });
}

// 주제 섹션 (주제 중앙 + 8개 세부)
function createTopicSection(section, sectionIdx) {
    const topicIdx = getSectionToTopicMap(sectionIdx);
    
    const positions = [
        [0, 0], [0, 1], [0, 2],
        [1, 0], [1, 1], [1, 2],
        [2, 0], [2, 1], [2, 2]
    ];

    positions.forEach(([row, col], idx) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            // 주제 (읽기 전용, 중앙에서 동기화)
            cell.className = 'mandal-cell topic';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.topics[topicIdx] || '';
            textarea.setAttribute('maxlength', '35');
            textarea.setAttribute('readonly', 'true');
            textarea.dataset.topicCell = topicIdx;
            cell.appendChild(textarea);
        } else {
            // 세부 계획
            const detailIdx = getDetailIndexFromPosition(row, col);
            cell.className = 'mandal-cell';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.details[topicIdx][detailIdx] || '';
            textarea.setAttribute('maxlength', '35');
            textarea.addEventListener('input', (e) => {
                mandalData.details[topicIdx][detailIdx] = e.target.value;
                syncListView();
            });
            cell.appendChild(textarea);
        }

        section.appendChild(cell);
    });
}

// ========================================
// 위치 매핑 함수
// ========================================
function getTopicIndexFromCenter(row, col) {
    // 중앙 3x3에서 8방향 인덱스 (중앙 제외)
    const map = [
        [0, 1, 2],
        [3, -1, 4],
        [5, 6, 7]
    ];
    return map[row][col];
}

function getSectionToTopicMap(sectionIdx) {
    // 섹션 인덱스 → 주제 인덱스
    const map = [0, 1, 2, 3, -1, 4, 5, 6, 7];
    return map[sectionIdx];
}

function getDetailIndexFromPosition(row, col) {
    // 3x3 위치 → 세부 인덱스 (중앙 제외)
    const map = [
        [0, 1, 2],
        [3, -1, 4],
        [5, 6, 7]
    ];
    return map[row][col];
}

// ========================================
// 동기화 함수
// ========================================
function syncTopicCells(topicIdx, value) {
    // 중앙에서 주제 변경 시 → 해당 섹션의 중앙 칸 업데이트
    const topicCells = document.querySelectorAll(`[data-topic-cell="${topicIdx}"]`);
    topicCells.forEach(cell => {
        cell.value = value;
    });
}

function syncListView() {
    // 목록 뷰가 현재 표시 중이면 재렌더링
    if (currentView === 'list') {
        renderListView();
    } else {
        // 목록 뷰가 숨겨져 있어도 데이터는 업데이트 (나중에 전환 시를 위해)
        updateListViewData();
    }
}

// 목록 뷰의 input 값들만 업데이트 (재렌더링 없이)
function updateListViewData() {
    // 핵심 목표
    const coreInput = document.getElementById('list-core-input');
    if (coreInput) {
        coreInput.value = mandalData.core;
    }
    
    // 주제들
    document.querySelectorAll('.list-topic-input').forEach(input => {
        const idx = parseInt(input.dataset.topicIdx);
        if (idx >= 0 && idx < 8) {
            input.value = mandalData.topics[idx];
        }
    });
    
    // 세부 계획들
    document.querySelectorAll('.list-detail input').forEach(input => {
        const topicIdx = parseInt(input.dataset.topicIdx);
        const detailIdx = parseInt(input.dataset.detailIdx);
        if (topicIdx >= 0 && topicIdx < 8 && detailIdx >= 0 && detailIdx < 8) {
            input.value = mandalData.details[topicIdx][detailIdx];
        }
    });
}

// ========================================
// 목록 뷰 렌더링
// ========================================
function renderListView() {
    const listContent = document.getElementById('list-content');
    listContent.innerHTML = '';

    // 핵심 목표
    const coreDiv = document.createElement('div');
    coreDiv.className = 'list-core';
    coreDiv.innerHTML = `
        <div class="list-core-label">핵심 목표</div>
        <input type="text" value="${mandalData.core}" maxlength="35" id="list-core-input">
    `;
    listContent.appendChild(coreDiv);

    document.getElementById('list-core-input').addEventListener('input', (e) => {
        mandalData.core = e.target.value;
        syncGridView();
    });

    // 8개 주제 섹션
    mandalData.topics.forEach((topic, topicIdx) => {
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'list-section';

        const topicDiv = document.createElement('div');
        topicDiv.className = 'list-topic';
        topicDiv.innerHTML = `
            <div class="list-topic-label">주제 ${topicIdx + 1}</div>
            <input type="text" value="${topic}" maxlength="35" class="list-topic-input" data-topic-idx="${topicIdx}">
        `;
        sectionDiv.appendChild(topicDiv);

        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'list-details';
        
        mandalData.details[topicIdx].forEach((detail, detailIdx) => {
            const detailDiv = document.createElement('div');
            detailDiv.className = 'list-detail';
            detailDiv.innerHTML = `
                <div class="list-detail-number">${detailIdx + 1}</div>
                <input type="text" value="${detail}" maxlength="35" data-topic-idx="${topicIdx}" data-detail-idx="${detailIdx}">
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
            syncGridView();
        });
    });

    document.querySelectorAll('.list-detail input').forEach(input => {
        input.addEventListener('input', (e) => {
            const topicIdx = parseInt(e.target.dataset.topicIdx);
            const detailIdx = parseInt(e.target.dataset.detailIdx);
            mandalData.details[topicIdx][detailIdx] = e.target.value;
            syncGridView();
        });
    });
}

function syncGridView() {
    // 목록에서 변경 시 → 그리드 업데이트
    
    // 핵심 목표 동기화
    const coreTextareas = document.querySelectorAll('.mandal-cell.core textarea');
    coreTextareas.forEach(t => t.value = mandalData.core);
    
    // 주제 동기화 (중앙 8개)
    document.querySelectorAll('[data-topic]').forEach(textarea => {
        const topicIdx = parseInt(textarea.dataset.topic);
        textarea.value = mandalData.topics[topicIdx];
    });
    
    // 주제 셀 동기화 (각 섹션 중앙)
    document.querySelectorAll('[data-topic-cell]').forEach(textarea => {
        const topicIdx = parseInt(textarea.dataset.topicCell);
        textarea.value = mandalData.topics[topicIdx];
    });
    
    // 세부 계획 동기화 - 그리드 재렌더링
    renderMandalGrid();
}

// ========================================
// 뷰 전환
// ========================================
function toggleView() {
    const mandalContainer = document.getElementById('mandal-container');
    const listView = document.getElementById('list-view');
    const toggleBtn = document.getElementById('toggle-view');

    if (currentView === 'list') {
        mandalContainer.style.display = 'none';
        listView.style.display = 'block';
        toggleBtn.classList.add('active');
    } else {
        mandalContainer.style.display = 'block';
        listView.style.display = 'none';
        toggleBtn.classList.remove('active');
    }
}

// ========================================
// 확대 모달
// ========================================
function openModal(sectionIdx) {
    const modal = document.getElementById('zoom-modal');
    const modalGrid = document.getElementById('modal-grid');
    const modalTitle = document.getElementById('modal-title');
    
    modalGrid.innerHTML = '';

    if (sectionIdx === 4) {
        // 중앙 섹션
        modalTitle.textContent = '핵심 목표 & 주제';
        renderModalCenter(modalGrid);
    } else {
        // 주제 섹션
        const topicIdx = getSectionToTopicMap(sectionIdx);
        modalTitle.textContent = mandalData.topics[topicIdx] || `주제 ${topicIdx + 1}`;
        renderModalTopic(modalGrid, topicIdx);
    }

    modal.classList.add('active');
    // 모바일에서 body 스크롤 방지
    if (window.innerWidth <= 1024) {
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.width = '100%';
    }
}

function closeModal() {
    document.getElementById('zoom-modal').classList.remove('active');
    // body 스크롤 복원
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
}

function renderModalCenter(grid) {
    const positions = [
        [0, 0], [0, 1], [0, 2],
        [1, 0], [1, 1], [1, 2],
        [2, 0], [2, 1], [2, 2]
    ];

    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            cell.className = 'modal-cell core';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.core;
            textarea.setAttribute('maxlength', '35');
            textarea.addEventListener('input', (e) => {
                mandalData.core = e.target.value;
                // 그리드의 핵심 목표 칸 업데이트
                const coreTextareas = document.querySelectorAll('.mandal-cell.core textarea');
                coreTextareas.forEach(t => t.value = e.target.value);
                syncListView();
            });
            cell.appendChild(textarea);
        } else {
            const topicIdx = getTopicIndexFromCenter(row, col);
            cell.className = 'modal-cell topic';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.topics[topicIdx] || '';
            textarea.setAttribute('maxlength', '35');
            textarea.addEventListener('input', (e) => {
                mandalData.topics[topicIdx] = e.target.value;
                syncTopicCells(topicIdx, e.target.value);
                // 그리드의 주제 칸도 업데이트
                const topicTextareas = document.querySelectorAll(`[data-topic="${topicIdx}"]`);
                topicTextareas.forEach(t => t.value = e.target.value);
                syncListView();
            });
            cell.appendChild(textarea);
        }

        grid.appendChild(cell);
    });
}

function renderModalTopic(grid, topicIdx) {
    const positions = [
        [0, 0], [0, 1], [0, 2],
        [1, 0], [1, 1], [1, 2],
        [2, 0], [2, 1], [2, 2]
    ];

    positions.forEach(([row, col]) => {
        const cell = document.createElement('div');
        const isCenter = row === 1 && col === 1;

        if (isCenter) {
            cell.className = 'modal-cell topic';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.topics[topicIdx] || '';
            textarea.setAttribute('readonly', 'true');
            cell.appendChild(textarea);
        } else {
            const detailIdx = getDetailIndexFromPosition(row, col);
            cell.className = 'modal-cell';
            const textarea = document.createElement('textarea');
            textarea.value = mandalData.details[topicIdx][detailIdx] || '';
            textarea.setAttribute('maxlength', '35');
            textarea.addEventListener('input', (e) => {
                mandalData.details[topicIdx][detailIdx] = e.target.value;
                // 그리드 재렌더링
                renderMandalGrid();
                syncListView();
            });
            cell.appendChild(textarea);
        }

        grid.appendChild(cell);
    });
}

// ========================================
// 색상 커스터마이징
// ========================================
function setupColorListeners() {
    document.getElementById('color-core-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.core textarea, .modal-cell.core textarea').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    document.getElementById('color-topic-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell.topic textarea, .modal-cell.topic textarea').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

    document.getElementById('color-detail-text')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic) textarea, .modal-cell:not(.core):not(.topic) textarea').forEach(cell => {
            cell.style.color = e.target.value;
        });
    });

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

    document.getElementById('color-border')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section, .modal-grid').forEach(section => {
            section.style.borderColor = e.target.value;
        });
    });

    document.getElementById('color-divider')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-section, .modal-grid').forEach(section => {
            section.style.background = e.target.value;
        });
    });

    document.getElementById('color-detail')?.addEventListener('input', (e) => {
        document.querySelectorAll('.mandal-cell:not(.core):not(.topic), .modal-cell:not(.core):not(.topic)').forEach(cell => {
            cell.style.backgroundColor = e.target.value;
        });
    });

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

    document.getElementById('cell-gap')?.addEventListener('input', (e) => {
        const value = e.target.value + 'px';
        document.getElementById('gap-value').textContent = value;
        document.getElementById('mandal-grid').style.gap = value;
    });
}

// ========================================
// 테마 프리셋
// ========================================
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

        document.querySelectorAll(".mandal-cell.core, .modal-cell.core").forEach(cell => {
            cell.style.backgroundColor = t.core;
        });
        document.querySelectorAll(".mandal-cell.core textarea, .modal-cell.core textarea").forEach(cell => {
            cell.style.color = t.coreText;
        });
        document.querySelectorAll(".mandal-cell.topic, .modal-cell.topic").forEach(cell => {
            cell.style.backgroundColor = t.topic;
        });
        document.querySelectorAll(".mandal-cell.topic textarea, .modal-cell.topic textarea").forEach(cell => {
            cell.style.color = t.topicText;
        });
        document.querySelectorAll(".mandal-section, .modal-grid").forEach(section => {
            section.style.borderColor = t.border;
            section.style.background = t.divider;
        });
        document.querySelectorAll(".mandal-cell:not(.core):not(.topic), .modal-cell:not(.core):not(.topic)").forEach(cell => {
            cell.style.backgroundColor = t.detail;
        });
        document.querySelectorAll(".mandal-cell:not(.core):not(.topic) textarea, .modal-cell:not(.core):not(.topic) textarea").forEach(cell => {
            cell.style.color = t.detailText;
        });
    }
}

// ========================================
// 스타일 초기화
// ========================================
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

    document.querySelectorAll(".mandal-cell.core, .modal-cell.core").forEach(cell => {
        cell.style.backgroundColor = "#ff9a9e";
    });
    document.querySelectorAll(".mandal-cell.core textarea, .modal-cell.core textarea").forEach(cell => {
        cell.style.color = "#ffffff";
    });
    document.querySelectorAll(".mandal-cell.topic, .modal-cell.topic").forEach(cell => {
        cell.style.backgroundColor = "#fff0f5";
    });
    document.querySelectorAll(".mandal-cell.topic textarea, .modal-cell.topic textarea").forEach(cell => {
        cell.style.color = "#ff6b9d";
    });
    document.querySelectorAll(".mandal-section, .modal-grid").forEach(section => {
        section.style.borderColor = "#ff9a9e";
        section.style.background = "#ffd1dc";
        section.style.borderRadius = "0px";
    });
    document.querySelectorAll(".mandal-cell:not(.core):not(.topic), .modal-cell:not(.core):not(.topic)").forEach(cell => {
        cell.style.backgroundColor = "#ffffff";
    });
    document.querySelectorAll(".mandal-cell:not(.core):not(.topic) textarea, .modal-cell:not(.core):not(.topic) textarea").forEach(cell => {
        cell.style.color = "#666666";
    });
    document.getElementById("mandal-grid").style.gap = "4px";
    document.getElementById("radius-value").textContent = "0px";
    document.getElementById("gap-value").textContent = "4px";
}

// ========================================
// 이미지 저장
// ========================================
function downloadImage() {
    const container = document.getElementById('mandal-container');
    
    html2canvas(container, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `만다라트_${mandalData.core}_${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
}