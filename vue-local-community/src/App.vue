<template>
  <div id="app-container">
    <div class="ambient-background"></div>

    <!-- 1. GNB 헤더 (통합 검색 및 전역 알림 반영) -->
    <header class="main-header">
      <div class="header-left">
        <h1 class="logo" @click="currentTab = 'home'">
          SEOUL <span class="accent-text">구석구석</span> 
        </h1>
        <nav class="nav-links">
          <button 
            :class="['nav-item', { active: currentTab === 'home' }]" 
            @click="currentTab = 'home'"
          >
            홈
          </button>
          <button 
            :class="['nav-item', { active: currentTab === 'tour' }]" 
            @click="currentTab = 'tour'"
          >
            서울 탐색
          </button>
          <button 
            :class="['nav-item', { active: currentTab === 'community' }]" 
            @click="currentTab = 'community'"
          >
            소통 광장
          </button>
        </nav>
      </div>

      <!-- 상단 우측 영역 -->
      <div class="header-right">
        <!-- 실시간 날씨 위젯 -->
        <div class="weather-widget" :title="weatherDetail">
          <span class="weather-glow"></span>
          <span class="weather-icon">{{ weatherData.icon }}</span>
          <span class="weather-temp">{{ weatherData.temp }}°C</span>
          <span class="weather-location">SEOUL</span>
        </div>

        <!-- 통합 검색 바 (JSON 데이터를 사이트 전역에서 실시간 검색) -->
        <div class="global-search-container">
          <input 
            v-model="globalSearchQuery" 
            type="text" 
            placeholder="어디로 떠나고 싶으신가요?"
            @focus="showSearchDropdown = true"
            @blur="hideSearchDropdownWithDelay"
            @keyup.enter="handleGlobalSearchEnter"
            class="global-search-input"
          />
          <span class="global-search-icon">🔍</span>
          
          <!-- 실시간 검색 추천 드롭다운 -->
          <div v-if="showSearchDropdown && globalSearchResults.length > 0" class="search-dropdown-results">
            <div 
              v-for="item in globalSearchResults.slice(0, 5)" 
              :key="item.id" 
              class="dropdown-item"
              @mousedown="selectGlobalSearchItem(item)"
            >
              <span class="item-category">[{{ item.category }}]</span>
              <span class="item-title">{{ item.title }}</span>
            </div>
          </div>
        </div>

        <!-- 북마크 퀵 메뉴 배지 -->
        <button class="icon-btn" @click="toggleBookmarkListModal" title="북마크 목록">
          <span class="icon-svg">⭐</span>
          <span v-if="bookmarkedTours.length > 0" class="badge-count">{{ bookmarkedTours.length }}</span>
        </button>

        <button class="profile-btn" title="마이페이지">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" alt="프로필" />
        </button>
      </div>
    </header>

    <!-- 2. 본문 영역 -->
    <main class="main-content">
      
      <!-- [탭 1: 홈 화면] -->
      <div v-if="currentTab === 'home'" class="tab-content">
        <!-- 모던 시네마틱 히어로 배너 (실시간 최다 북마크 명소 노출) -->
        <section class="hero-section">
          <div class="hero-card">
            <div class="hero-overlay"></div>
            <img src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1800&q=90" alt="서울 야경" class="hero-img" />
            <div class="hero-content">
              <span class="hero-badge">TODAY'S HIGHLIGHT</span>
              <!-- JSON에서 실시간으로 추천 데이터를 가져와 렌더링 -->
              <h2>가장 서울다운 장소,<br><span class="highlight-serif">{{ featuredTourItem?.title || '경복궁' }}</span></h2>
              <p>{{ featuredTourItem?.overview?.slice(0, 100) || '시간이 멈춘 듯 고풍스러운 아름다움을 지닌 명소를 지금 바로 만나보세요.' }}...</p>
              <button class="hero-cta" @click="viewFeaturedItem">자세히 보기 →</button>
            </div>
          </div>
        </section>

        <!-- 퀵 메뉴 그리드 (JSON 데이터 로드 트리거) -->
        <section class="quick-menu-section">
          <div class="section-title-wrap">
            <span class="subtitle">CATEGORIES</span>
            <h3>원하는 테마로 만나는 서울</h3>
          </div>
          <div class="quick-menu-grid">
            <div 
              v-for="(info, key) in categoryFiles" 
              :key="key" 
              class="menu-item" 
              @click="changeCategoryAndGo(key)"
            >
              <div :class="['menu-icon-wrapper', info.class]">{{ info.icon }}</div>
              <span class="menu-label">{{ key }}</span>
            </div>
          </div>
        </section>

        <!-- 로컬 JSON 데이터를 활용한 실시간 인기 명소 피드 추천 카드 -->
        <section class="ai-summary-section">
          <div class="ai-summary-header">
            <div class="ai-title">
              <span class="ai-glow-badge">REAL-TIME DB FEED</span>
              <h4>로컬 데이터를 연동한 지금 추천 명소</h4>
            </div>
          </div>

          <!-- JSON DB에서 직접 추출한 4개의 실제 명소 카드 배치 -->
          <div class="reviews-wrapper">
            <div 
              class="review-card" 
              v-for="(item, index) in localRecommendedList" 
              :key="item.id"
              @click="viewLocalItem(item)"
            >
              <div class="review-image-wrap">
                <!-- 이미지 부재 시 Unsplash의 서울 카테고리 뷰로 다이내믹 대체 -->
                <img :src="getDynamicImageUrl(item.title, index)" alt="명소 이미지" />
                <span class="tag-badge">{{ item.category }}</span>
              </div>
              <div class="review-body">
                <div class="review-top-meta">
                  <span class="author">📍 {{ item.addr1 ? item.addr1.split(' ')[1] : '서울' }}</span>
                  <span class="date">실시간 추천</span>
                </div>
                <h5 class="review-title">{{ item.title }}</h5>
                <p class="review-desc">{{ item.overview || '상세 정보가 준비 중인 서울의 매력적인 명소입니다.' }}</p>
                <div class="review-footer">
                  <span class="stat-item">📞 {{ item.tel || '정보 없음' }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- [탭 2: 서울 여행지 탐색 화면] -->
      <div v-if="currentTab === 'tour'" class="tab-content tour-page">
        <!-- 카테고리 스위처 바 -->
        <div class="category-segment-container">
          <div class="segment-scroll-wrapper">
            <button 
              v-for="(file, key) in categoryFiles" 
              :key="key" 
              :class="['segment-btn', { active: selectedCategory === key }]"
              @click="selectedCategory = key; loadSelectedCategoryData()"
            >
              <span class="seg-icon">{{ file.icon }}</span>
              <span class="seg-text">{{ key }}</span>
            </button>
          </div>
          <span class="data-count-text" v-if="!isLoading">
            총 {{ tourList.length }}개 매칭됨
          </span>
        </div>

        <div class="tour-layout">
          <!-- 명소 목록 패널 -->
          <div class="tour-list-panel">
            <div class="panel-header">
              <h2>조회 리스트</h2>
            </div>
            
            <!-- 스켈레톤 로딩 바 추가로 UX 품질 극대화 -->
            <div v-if="isLoading" class="skeleton-list">
              <div v-for="n in 5" :key="n" class="skeleton-item"></div>
            </div>

            <div v-else class="tour-list-scroll">
              <div 
                v-for="(item, index) in tourList" 
                :key="item.id || index" 
                class="tour-card-item"
                :class="{ 'active-item': selectedTour && selectedTour.id === item.id }"
                @click="selectedTour = item"
              >
                <div class="tour-card-header">
                  <h4>{{ item.title }}</h4>
                  <button 
                    class="bookmark-btn" 
                    @click.stop="toggleTourBookmark(item)"
                  >
                    {{ isTourBookmarked(item) ? '★' : '☆' }}
                  </button>
                </div>
                <p class="card-address">{{ item.addr1 || '주소 정보 준비 중' }}</p>
              </div>
              <div v-if="tourList.length === 0" class="no-data-warning">
                표시할 데이터가 없습니다.
              </div>
            </div>
          </div>

          <!-- 상세 정보 패널 (미니멀 갤러리) -->
          <div class="tour-detail-panel">
            <div v-if="selectedTour" class="detail-box">
              <div class="detail-header-card">
                <div class="detail-title-row">
                  <h3>{{ selectedTour.title }}</h3>
                  <button 
                    class="bookmark-large-btn"
                    :class="{ 'bookmarked': isTourBookmarked(selectedTour) }"
                    @click="toggleTourBookmark(selectedTour)"
                  >
                    {{ isTourBookmarked(selectedTour) ? '★ 저장됨' : '☆ 북마크' }}
                  </button>
                </div>
                
                <div class="meta-info-grid">
                  <div class="meta-info-item" v-if="selectedTour.addr1">
                    <span class="meta-label">위치</span>
                    <span class="meta-value">{{ selectedTour.addr1 }}</span>
                  </div>
                  <div class="meta-info-item" v-if="selectedTour.tel">
                    <span class="meta-label">문의</span>
                    <span class="meta-value">{{ selectedTour.tel }}</span>
                  </div>
                </div>
              </div>

              <div class="desc-scroll">
                <div class="desc-inner">
                  <h4>상세 소개</h4>
                  <p class="desc">{{ selectedTour.overview }}</p>
                </div>
              </div>
              
              <!-- 가상 지도 -->
              <div class="mock-map">
                <div class="map-grid-pattern"></div>
                <div class="map-indicator">
                  <span class="ping-circle"></span>
                  <p class="map-title">{{ selectedTour.title }}</p>
                  <span class="map-coordinates">GPS: {{ selectedTour.mapy }}, {{ selectedTour.mapx }}</span>
                </div>
              </div>
            </div>
            <div v-else class="no-selection">
              <div class="no-selection-inner">
                <span class="pulse-icon">🗺️</span>
                <p>왼쪽 리스트에서 탐색하고 싶으신 공간을 선택해 주세요.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- [탭 3: 커뮤니티] -->
      <div v-if="currentTab === 'community'" class="tab-content community-page">
        <div class="community-header">
          <div class="community-title-area">
            <h2>에디터 & 여행자 스페이스</h2>
            <div class="search-bar-wrap">
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="게시글 검색..." 
              />
              <span class="search-deco">🔍</span>
            </div>
          </div>
          <button class="write-btn" @click="showWriteModal = true">📝 여행 이야기 기록</button>
        </div>

        <div class="community-grid-layout">
          <div 
            v-for="(post) in filteredPosts" 
            :key="post.id" 
            class="community-feed-card"
            @click="viewPost(post)"
          >
            <div class="feed-img-box" v-if="post.image">
              <img :src="post.image" alt="피드 커버" />
            </div>
            <div class="feed-content">
              <span class="feed-date">{{ post.date }}</span>
              <h4 class="feed-title">
                {{ post.title }}
                <span v-if="isPostBookmarked(post)" class="feed-bookmark-mark">🔖</span>
              </h4>
              <p class="feed-preview">{{ post.content }}</p>
              <div class="feed-footer">
                <span class="feed-author">@{{ post.author }}</span>
                <div class="feed-stats">
                  <span>👁️ {{ post.views }}</span>
                  <span class="heart-accent">❤️ {{ post.likes }}</span>
                </div>
              </div>
            </div>
          </div>
          <div v-if="filteredPosts.length === 0" class="no-results-box">
            등록된 게시글이 없거나 검색 결과가 존재하지 않습니다.
          </div>
        </div>
      </div>
    </main>

    <!-- 3. 컴팩트 AI 챗봇 컴포넌트 -->
    <div class="chatbot-floating-container">
      <button 
        @click="isChatOpen = !isChatOpen" 
        class="floating-btn"
        :class="{ 'active': isChatOpen }"
      >
        <span v-if="!isChatOpen" class="ai-button-inner">
          <span class="sparkle">✨</span> AI
        </span>
        <span v-else>✕</span>
      </button>

      <div v-if="isChatOpen" class="chat-window">
        <div class="chat-header">
          <div class="ai-logo-wrap">
            <span class="ai-indicator-dot"></span>
            <h3>SEOUL BOT 🤖</h3>
          </div>
          <span class="status-online">실시간 가이드</span>
        </div>
        <div class="chat-messages" ref="chatMessageContainer">
          <div 
            v-for="(msg, index) in chatMessages" 
            :key="index" 
            :class="['message-wrapper', msg.role]"
          >
            <div class="message-bubble">
              {{ msg.content }}
            </div>
          </div>
          <div v-if="isChatLoading" class="message-wrapper assistant">
            <div class="message-bubble loading">
              AI 분석 엔진이 가이드를 준비하고 있습니다...
            </div>
          </div>
        </div>
        <form @submit.prevent="sendChatMessage" class="chat-input-form">
          <input 
            v-model="chatInput" 
            type="text" 
            placeholder="예시: 경복궁 근처 가볼 만한 곳 추천해 줘" 
            :disabled="isChatLoading"
          />
          <button type="submit" :disabled="isChatLoading || !chatInput.trim()">전송</button>
        </form>
      </div>
    </div>

    <!-- 4. 북마크 관리 전역 모달 -->
    <div v-if="showBookmarkModal" class="modal-overlay" @click="showBookmarkModal = false">
      <div class="modal-content bookmark-modal" @click.stop>
        <div class="modal-top-actions">
          <span class="modal-category-tag">SAVED LIST</span>
          <button class="close-top-btn" @click="showBookmarkModal = false">✕</button>
        </div>
        <h3>내가 북마크한 서울 명소</h3>
        <div class="bookmark-modal-list">
          <div v-if="bookmarkedTours.length === 0" class="no-bookmarks">
            북마크한 명소가 없습니다. 탐색 탭에서 별을 눌러 등록해 보세요!
          </div>
          <div 
            v-for="bookmark in bookmarkedTours" 
            :key="bookmark" 
            class="bookmark-modal-item"
            @click="jumpToBookmark(bookmark)"
          >
            <span>📍 {{ bookmark }}</span>
            <button class="remove-bookmark" @click.stop="removeBookmarkByName(bookmark)">제거</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 5. 모달 창: 글 보기 -->
    <div v-if="selectedPost" class="modal-overlay" @click="selectedPost = null">
      <div class="modal-content" @click.stop>
        <div class="modal-top-actions">
          <span class="modal-category-tag">TRAVEL LOG</span>
          <div class="modal-action-btns">
            <button 
              class="bookmark-post-btn"
              :class="{ 'saved': isPostBookmarked(selectedPost) }"
              @click="togglePostBookmark(selectedPost)"
            >
              {{ isPostBookmarked(selectedPost) ? '🔖 저장됨' : '📑 북마크' }}
            </button>
            <button class="close-top-btn" @click="selectedPost = null">✕</button>
          </div>
        </div>

        <h3 class="modal-h3">{{ selectedPost.title }}</h3>
        <div class="modal-meta-row">
          <span class="author-avatar-name">By <strong>{{ selectedPost.author }}</strong></span>
          <span class="meta-divider">|</span>
          <span>{{ selectedPost.date }}</span>
          <span class="meta-divider">|</span>
          <span>조회수 {{ selectedPost.views }}</span>
        </div>
        
        <div v-if="selectedPost.image" class="modal-image-container">
          <img :src="selectedPost.image" alt="첨부 이미지" />
        </div>

        <div class="modal-body-scroll">
          <p class="modal-body-text">{{ selectedPost.content }}</p>
        </div>
        
        <div class="modal-footer-interactions">
          <button class="like-btn" @click="incrementLike(selectedPost)">
            ❤️ 공감 {{ selectedPost.likes }}
          </button>
          <button class="close-btn" @click="selectedPost = null">닫기</button>
        </div>
      </div>
    </div>

    <!-- 6. 모달 창: 글 쓰기 -->
    <div v-if="showWriteModal" class="modal-overlay">
      <div class="modal-content write-modal" @click.stop>
        <div class="modal-top-actions">
          <span class="modal-category-tag">WRITE</span>
          <button class="close-top-btn" @click="closeWriteModal">✕</button>
        </div>
        <h3>당신의 서울 이야기를 들려주세요</h3>
        
        <div class="input-grid">
          <div class="input-group">
            <label>제목</label>
            <input v-model="newPost.title" type="text" placeholder="예: 한적하게 걷기 좋은 돌담길 코스" />
          </div>
          <div class="input-group">
            <label>작성자</label>
            <input v-model="newPost.author" type="text" placeholder="필명을 입력하세요" />
          </div>
          <div class="input-group">
            <label>대표 이미지</label>
            <div class="file-upload-zone">
              <input type="file" accept="image/*" @change="handleImageUpload" class="file-input" id="file-uploader" />
              <label for="file-uploader" class="file-dummy">
                <span v-if="!imagePreview">📸 클릭하여 이미지 업로드하기</span>
                <span v-else>파일이 선택되었습니다.</span>
              </label>
              <div v-if="imagePreview" class="image-preview-box">
                <img :src="imagePreview" alt="미리보기" />
                <button class="remove-img-btn" @click="clearSelectedImage">삭제</button>
              </div>
            </div>
          </div>
          <div class="input-group">
            <label>내용</label>
            <textarea v-model="newPost.content" placeholder="이곳에 머물며 느꼈던 따스한 기억이나 꿀팁들을 자유롭게 적어보세요..." rows="5"></textarea>
          </div>
        </div>

        <div class="modal-actions">
          <button class="cancel-btn" @click="closeWriteModal">취소</button>
          <button class="submit-btn" @click="submitNewPost">발행하기</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';

// 탭 정보
const currentTab = ref('home');

// 로딩 유무
const isLoading = ref(false);

// 날씨 정보
const weatherData = ref({ temp: '26', icon: '☀️', skyStatus: '맑음' });
const weatherDetail = ref('오늘 서울 날씨는 아주 화창하여 걷기 좋습니다.');

// 북마크 모달창 제어 변수
const showBookmarkModal = ref(false);
const bookmarkedTours = ref([]);
const bookmarkedPosts = ref([]);

// 실시간 전역 검색 필드
const globalSearchQuery = ref('');
const showSearchDropdown = ref(false);

// 커뮤니티 내부 검색용 필드
const searchQuery = ref('');

// 7대 영역 파일 구조 정의 및 매핑
const categoryFiles = {
  '관광지': { file: '서울_관광지.json', icon: '🗺️', class: 'i-tour' },
  '레포츠': { file: '서울_레포츠.json', icon: '🏃', class: 'i-sports' },
  '문화시설': { file: '서울_문화시설.json', icon: '🏛️', class: 'i-culture' },
  '쇼핑': { file: '서울_쇼핑.json', icon: '🛍️', class: 'i-shop' },
  '숙박': { file: '서울_숙박.json', icon: '🏨', class: 'i-stay' },
  '여행코스': { file: '서울_여행코스.json', icon: '🚶', class: 'i-course' },
  '축제공연행사': { file: '서울_축제공연행사.json', icon: '📅', class: 'i-fest' }
};

// 동적으로 처리되는 탐색 탭의 데이터 리스트
const selectedCategory = ref('관광지');
const tourList = ref([]);
const selectedTour = ref(null);

// 모든 JSON 데이터를 통합하여 전역에 저장하는 마스터 DB
const masterSeoulDB = ref([]);

// 홈화면 노출용 피쳐 명소 및 추천 명소 리스트
const featuredTourItem = ref(null);
const localRecommendedList = ref([]);

// 기본 Fallback 데이터 (로딩 지연 또는 로컬 파일 유실 대비 최후의 방어용)
const fallbackData = {
  '관광지': [
    { id: 'tour-1', title: '경복궁', addr1: '서울특별시 종로구 사직로 161', mapx: '126.9770', mapy: '37.5796', tel: '02-3700-3900', overview: '조선 왕조의 법궁으로, 웅장한 근정전과 연못 위에 그림처럼 떠 있는 경회루가 사계절 내내 독보적인 자태를 뽐냅니다.' },
    { id: 'tour-2', title: 'N서울타워', addr1: '서울특별시 용산구 남산공원길 105', mapx: '126.9882', mapy: '37.5511', tel: '02-3455-9277', overview: '서울의 중심 남산 꼭대기에 솟아 있는 랜드마크 타워입니다. 전망대에서는 360도로 서울 시가지 야경을 한눈에 감상할 수 있습니다.' }
  ]
};

// 커뮤니티 데이터
const communityPosts = ref([
  { id: 1, title: "주말 한강공원 피크닉 명소 공유합니다!", author: "서울매니아", date: "2026-07-12", content: "여의나루역 앞 잔디밭은 텐트 치기도 좋고 푸드트럭 먹거리가 많아 최고예요. 노을 보며 한강 라면 먹으면 천국이 따로 없습니다.", image: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80", views: 258, likes: 42 },
  { id: 2, title: "경복궁 한복 대여 팁과 야간개장 후기", author: "궁궐나들이", date: "2026-07-14", content: "야간개장 표 구하느라 조금 고생했지만 정말 보람찼어요. 경회루 물빛에 투영된 궁전 모습은 카메라 셔터를 멈추지 않게 하네요.", image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80", views: 194, likes: 33 }
]);

// 글쓰기 바인딩 데이터
const showWriteModal = ref(false);
const selectedPost = ref(null);
const newPost = ref({ title: '', author: '', content: '' });
const imageFile = ref(null);
const imagePreview = ref('');

onMounted(async () => {
  // 로컬 저장소 북마크 동기화
  const savedTours = localStorage.getItem('seoul_bookmarked_tours');
  if (savedTours) bookmarkedTours.value = JSON.parse(savedTours);

  const savedPosts = localStorage.getItem('seoul_bookmarked_posts');
  if (savedPosts) bookmarkedPosts.value = JSON.parse(savedPosts);

  fetchWeatherData();
  
  // 앱 구동 즉시 로컬 모든 JSON 데이터 파싱 및 통합 로드 실행
  await initializeMasterDB();
  await loadSelectedCategoryData();
});

// [★ 변수명 수정 부분] 'results' 중복 회피를 위해 'dbFetchResults'로 변경
const initializeMasterDB = async () => {
  const fetchPromises = Object.entries(categoryFiles).map(async ([categoryName, info]) => {
    try {
      const res = await fetch(`/data/${info.file}`);
      if (!res.ok) throw new Error(`네트워크 파일 로드 실패: ${info.file}`);
      
      const data = await res.json();
      let rawList = [];

      // 1. 유연한 공공데이터 구조 분석기 작동
      if (Array.isArray(data)) {
        rawList = data;
      } else if (data.items && Array.isArray(data.items)) {
        rawList = data.items;
      } else if (data.item && Array.isArray(data.item)) {
        rawList = data.item;
      } else if (data.DATA && Array.isArray(data.DATA)) {
        rawList = data.DATA;
      } else if (data.row && Array.isArray(data.row)) {
        rawList = data.row;
      } else {
        // 내부 키 순환 및 2차 깊이의 배열 구조 자동 스캐닝
        const keys = Object.keys(data);
        for (const key of keys) {
          if (Array.isArray(data[key])) {
            rawList = data[key];
            break;
          } else if (data[key] && typeof data[key] === 'object') {
            const subKeys = Object.keys(data[key]);
            const foundSubArray = subKeys.find(sk => Array.isArray(data[key][sk]));
            if (foundSubArray) {
              rawList = data[key][foundSubArray];
              break;
            }
          }
        }
      }

      // 2. 다양한 변수 포맷 통합 전역 정제 매핑
      return rawList.map((item, index) => {
        const title = item.title || item.name || item.TITLE || item.NAME || item.fac_name || '정보 없음';
        const addr1 = item.addr1 || item.address || item.ADDR1 || item.ADDRESS || item.addr || '';
        const overview = item.overview || item.desc || item.introduction || item.OVERVIEW || item.description || '상세 내용 정보 준비 중';
        const mapx = item.mapx || item.gpsx || item.lon || item.lng || '126.9780';
        const mapy = item.mapy || item.gpsy || item.lat || '37.5665';
        const tel = item.tel || item.phone || item.TEL || '정보 없음';

        return {
          ...item,
          id: item.id || `${categoryName}-${index}-${Math.random().toString(36).substr(2, 5)}`,
          title,
          addr1,
          overview,
          mapx,
          mapy,
          tel,
          category: categoryName
        };
      });
    } catch (err) {
      console.warn(`${info.file} 로딩 중 에러 발생 (Fallback 대체):`, err);
      return (fallbackData[categoryName] || []).map(item => ({ ...item, category: categoryName }));
    }
  });

  // results -> dbFetchResults 로 변경하여 충돌 해결
  const dbFetchResults = await Promise.all(fetchPromises);
  masterSeoulDB.value = dbFetchResults.flat();

  console.log("🔥 [완전 분석 완료] 통합 로드된 서울 마스터 데이터 개수: ", masterSeoulDB.value.length);

  // 로드 완료된 실시간 DB를 기반으로 홈 화면 데이터 구축
  if (masterSeoulDB.value.length > 0) {
    const validItems = masterSeoulDB.value.filter(item => item.overview && item.overview !== '상세 내용 정보 준비 중');
    const sourcePool = validItems.length > 0 ? validItems : masterSeoulDB.value;
    
    // 오늘의 추천 명소 1개 선정
    featuredTourItem.value = sourcePool[Math.floor(Math.random() * sourcePool.length)];
    
    // 실시간 다이나믹 피드 카드 4개 무작위 빌딩
    localRecommendedList.value = [...sourcePool]
      .sort(() => 0.5 - Math.random())
      .slice(0, 4);
  }
};

// 검색 드롭다운 입력값 실시간 대조 검색
const globalSearchResults = computed(() => {
  const q = globalSearchQuery.value.trim().toLowerCase();
  if (!q) return [];
  return masterSeoulDB.value.filter(item => 
    item.title.toLowerCase().includes(q) || 
    item.addr1.toLowerCase().includes(q)
  );
});

// 검색 추천 항목 클릭 시 해당 페이지 및 카테고리로 부드러운 자동 렌더링 전환
const selectGlobalSearchItem = (item) => {
  selectedCategory.value = item.category;
  currentTab.value = 'tour';
  
  loadSelectedCategoryData().then(() => {
    const target = tourList.value.find(t => t.title === item.title);
    if (target) selectedTour.value = target;
  });
  
  globalSearchQuery.value = '';
  showSearchDropdown.value = false;
};

const hideSearchDropdownWithDelay = () => {
  setTimeout(() => {
    showSearchDropdown.value = false;
  }, 250);
};

const handleGlobalSearchEnter = () => {
  if (globalSearchResults.value.length > 0) {
    selectGlobalSearchItem(globalSearchResults.value[0]);
  }
};

// 카테고리 퀵 가기 버튼
const changeCategoryAndGo = (categoryName) => {
  selectedCategory.value = categoryName;
  loadSelectedCategoryData();
  currentTab.value = 'tour';
};

const viewFeaturedItem = () => {
  if (featuredTourItem.value) {
    selectGlobalSearchItem(featuredTourItem.value);
  }
};

const viewLocalItem = (item) => {
  selectGlobalSearchItem(item);
};

// [서울 탐색] 탭 개별 카테고리 로드 함수
const loadSelectedCategoryData = async () => {
  isLoading.value = true;
  
  if (masterSeoulDB.value.length > 0) {
    const filtered = masterSeoulDB.value.filter(item => item.category === selectedCategory.value);
    if (filtered.length > 0) {
      tourList.value = filtered;
      selectedTour.value = tourList.value[0];
      isLoading.value = false;
      return;
    }
  }

  const categoryInfo = categoryFiles[selectedCategory.value];
  if (!categoryInfo) {
    isLoading.value = false;
    return;
  }

  try {
    const res = await fetch(`/data/${categoryInfo.file}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    let rawList = [];

    if (Array.isArray(data)) {
      rawList = data;
    } else if (data.items && Array.isArray(data.items)) {
      rawList = data.items;
    } else if (data.item && Array.isArray(data.item)) {
      rawList = data.item;
    } else if (data.row && Array.isArray(data.row)) {
      rawList = data.row;
    } else if (data.DATA && Array.isArray(data.DATA)) {
      rawList = data.DATA;
    } else {
      const keys = Object.keys(data);
      for (const key of keys) {
        if (Array.isArray(data[key])) { rawList = data[key]; break; }
      }
    }

    tourList.value = rawList.map((item, index) => {
      return {
        id: item.id || `${selectedCategory.value}-${index}`,
        title: item.title || item.name || item.TITLE || item.NAME || item.fac_name || '정보 없음',
        addr1: item.addr1 || item.address || item.ADDR1 || item.ADDRESS || item.addr || '',
        mapx: item.mapx || item.gpsx || item.lon || '126.9780',
        mapy: item.mapy || item.gpsy || item.lat || '37.5665',
        tel: item.tel || item.phone || '정보 없음',
        overview: item.overview || item.desc || item.introduction || '상세 정보 준비 중'
      };
    });
  } catch {
    tourList.value = fallbackData[selectedCategory.value] || [];
  } finally {
    isLoading.value = false;
    selectedTour.value = tourList.value.length > 0 ? tourList.value[0] : null;
  }
};

const getDynamicImageUrl = (title, index) => {
  return `https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80&sig=${index}`;
};

// 북마크 제어
const toggleTourBookmark = (tour) => {
  const index = bookmarkedTours.value.indexOf(tour.title);
  if (index > -1) {
    bookmarkedTours.value.splice(index, 1);
  } else {
    bookmarkedTours.value.push(tour.title);
  }
  localStorage.setItem('seoul_bookmarked_tours', JSON.stringify(bookmarkedTours.value));
};
const isTourBookmarked = (tour) => bookmarkedTours.value.includes(tour.title);

const togglePostBookmark = (post) => {
  const index = bookmarkedPosts.value.indexOf(post.id);
  if (index > -1) {
    bookmarkedPosts.value.splice(index, 1);
  } else {
    bookmarkedPosts.value.push(post.id);
  }
  localStorage.setItem('seoul_bookmarked_posts', JSON.stringify(bookmarkedPosts.value));
};
const isPostBookmarked = (post) => bookmarkedPosts.value.includes(post.id);

const toggleBookmarkListModal = () => {
  showBookmarkModal.value = !showBookmarkModal.value;
};

const removeBookmarkByName = (name) => {
  bookmarkedTours.value = bookmarkedTours.value.filter(b => b !== name);
  localStorage.setItem('seoul_bookmarked_tours', JSON.stringify(bookmarkedTours.value));
};

const jumpToBookmark = (name) => {
  showBookmarkModal.value = false;
  const target = masterSeoulDB.value.find(item => item.title === name);
  if (target) {
    selectGlobalSearchItem(target);
  }
};

// 커뮤니티 데이터 제어
const filteredPosts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return communityPosts.value;
  return communityPosts.value.filter(post => 
    post.title.toLowerCase().includes(query) ||
    post.content.toLowerCase().includes(query) ||
    post.author.toLowerCase().includes(query)
  );
});

const viewPost = (post) => {
  post.views += 1;
  selectedPost.value = post;
};

const incrementLike = (post) => {
  post.likes += 1;
};

const handleImageUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    imageFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => { imagePreview.value = e.target.result; };
    reader.readAsDataURL(file);
  }
};

const clearSelectedImage = () => {
  imageFile.value = null;
  imagePreview.value = '';
};

const closeWriteModal = () => {
  showWriteModal.value = false;
  newPost.value = { title: '', author: '', content: '' };
  clearSelectedImage();
};

const submitNewPost = () => {
  if (!newPost.value.title || !newPost.value.author || !newPost.value.content) {
    alert('내용을 모두 완성해 주세요.');
    return;
  }
  const today = new Date().toISOString().split('T')[0];
  communityPosts.value.unshift({
    id: Date.now(),
    title: newPost.value.title,
    author: newPost.value.author,
    date: today,
    content: newPost.value.content,
    image: imagePreview.value || 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80',
    views: 0,
    likes: 0
  });
  closeWriteModal();
};

const fetchWeatherData = async () => {
  try {
    const mockWeatherResponse = { temp: '26', sky: '맑음' };
    weatherData.value = { temp: mockWeatherResponse.temp, icon: '☀️', skyStatus: mockWeatherResponse.sky };
    weatherDetail.value = `서울 실시간 날씨: ${mockWeatherResponse.sky} (${mockWeatherResponse.temp}도)`;
  } catch (err) {
    console.error("날씨 연동 오류 방어: ", err);
  }
};

// 🤖 챗봇 가이드 제어 파트
const isChatOpen = ref(false);
const chatInput = ref('');
const isChatLoading = ref(false);
const chatMessageContainer = ref(null);
const chatMessages = ref([
  { role: 'assistant', content: '안녕하세요! 구축된 서울 마스터 DB 정보를 즉각적으로 활용 가능한 스마트 로봇입니다. 궁금한 장소명을 입력하면 즉시 데이터셋을 조회하여 안내를 보조할 수 있습니다! 🗺️' }
]);

const scrollToBottom = async () => {
  await nextTick();
  if (chatMessageContainer.value) {
    chatMessageContainer.value.scrollTop = chatMessageContainer.value.scrollHeight;
  }
};

// 챗봇 답변 퀄리티 고도화: 로컬 마스터 데이터베이스(JSON) 실시간 스마트 스캐닝
const getLocalDBContext = (query) => {
  const cleanQuery = query.trim().toLowerCase();
  if (cleanQuery.length < 2) return '';
  
  const matched = masterSeoulDB.value.filter(item => {
    return (item.title && item.title.toLowerCase().includes(cleanQuery)) ||
           (item.addr1 && item.addr1.toLowerCase().includes(cleanQuery)) ||
           (item.overview && item.overview.toLowerCase().includes(cleanQuery));
  });

  if (matched.length === 0) return '';
  return matched.slice(0, 4).map(item => 
    `- [카테고리: ${item.category}] 명소명: "${item.title}" / 주소: "${item.addr1}" / 개요: "${item.overview.slice(0, 150)}..."`
  ).join('\n\n');
};

const sendChatMessage = async () => {
  if (!chatInput.value.trim() || isChatLoading.value) return;

  const userText = chatInput.value;
  chatMessages.value.push({ role: 'user', content: userText });
  chatInput.value = '';
  isChatLoading.value = true;
  await scrollToBottom();

  const matchedContext = getLocalDBContext(userText);

  const systemPrompt = {
    role: 'system',
    content: `
      너는 서울 구석구석 앱의 '실시간 정보 융합' 전담 전문 AI 비서야.
      사용자가 질문한 질문 속에 우리 로컬 서울 데이터베이스 내용이 감지된다면 아래의 제공된 데이터를 우선적으로 요약 및 정리해줘.
      제공된 데이터가 유효한 경우, 그 주소와 고유 설명을 친절하게 구조화하여 보여주되 서울을 홍보하는 활기찬 말투로 대답해줘.
      
      [매칭된 내부 서울 데이터베이스 자료]
      ${matchedContext || '사용자 검색어에 매칭되는 정확한 내부 DB 정보 없음. 대신 네가 알고 있는 지식을 활용해서 맞춤 제안을 진행해줘.'}
    `
  };

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          systemPrompt,
          ...chatMessages.value.map(msg => ({ role: msg.role, content: msg.content }))
        ],
        temperature: 0.65
      })
    });

    if (!response.ok) throw new Error();

    const resData = await response.json();
    const reply = resData.choices[0].message.content;
    chatMessages.value.push({ role: 'assistant', content: reply });
  } catch (err) {
    chatMessages.value.push({ role: 'assistant', content: '네트워크 통신이 고르지 못해 답변을 지연하고 있습니다. 상단의 전역 검색창을 이용해 명소를 검색해 보세요!' });
  } finally {
    isChatLoading.value = false;
    await scrollToBottom();
  }
};
</script>

<style>
/* CSS 스타일 통합 및 고급 UI 정의 */
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Playfair+Display:ital,wght@0,600;1,400&family=Pretendard:wght@300;400;600;800&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Pretendard', sans-serif;
  background-color: #0b0f19;
  color: #f1f5f9;
  overflow-x: hidden;
}

.ambient-background {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background: 
    radial-gradient(circle at 15% 15%, rgba(59, 130, 246, 0.12) 0%, transparent 40%),
    radial-gradient(circle at 85% 85%, rgba(6, 182, 212, 0.1) 0%, transparent 50%),
    #0b0f19;
  z-index: -1;
  pointer-events: none;
}

#app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* GNB 헤더 */
.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 50px;
  height: 85px;
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  font-size: 1.5rem;
  font-weight: 800;
  color: #ffffff;
  cursor: pointer;
}

.logo .accent-text {
  background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-links {
  display: flex;
  gap: 8px;
  margin-left: 30px;
}

.nav-item {
  background: none;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  color: #94a3b8;
  padding: 10px 20px;
  cursor: pointer;
  border-radius: 30px;
  transition: all 0.3s;
}

.nav-item.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%);
  border: 1px solid rgba(6, 182, 212, 0.3);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 전역 검색 입력 필드 */
.global-search-container {
  position: relative;
  width: 250px;
}

.global-search-input {
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 10px 16px 10px 38px;
  border-radius: 30px;
  color: #ffffff;
  outline: none;
  font-size: 0.85rem;
  transition: all 0.3s;
}

.global-search-input:focus {
  width: 320px;
  background: rgba(15, 23, 42, 0.9);
  border-color: #06b6d4;
  box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
}

.global-search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.85rem;
  color: #94a3b8;
}

/* 검색 추천 드롭다운 */
.search-dropdown-results {
  position: absolute;
  top: 48px;
  right: 0;
  width: 350px;
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  overflow: hidden;
  z-index: 1000;
}

.dropdown-item {
  padding: 12px 18px;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  cursor: pointer;
  display: flex;
  gap: 8px;
  font-size: 0.85rem;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.item-category {
  color: #06b6d4;
  font-weight: 700;
}

.item-title {
  color: #f1f5f9;
}

/* 북마크 배지 아이콘 */
.icon-btn {
  position: relative;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
}

.badge-count {
  position: absolute;
  top: -2px;
  right: -2px;
  background-color: #ef4444;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-btn {
  background: none;
  border: none;
  cursor: pointer;
}

.profile-btn img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

/* 메인 프레임 단락 */
.main-content {
  flex: 1;
}

.tab-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 24px;
  animation: contentFadeIn 0.5s ease-out;
}

/* 스켈레톤 로더 */
.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-item {
  height: 80px;
  background: linear-gradient(90deg, rgba(255,255,255,0.02) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.02) 75%);
  background-size: 200% 100%;
  border-radius: 12px;
  animation: skeletonLoading 1.5s infinite;
}

@keyframes skeletonLoading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 영웅 배너 */
.hero-section { margin-bottom: 50px; }
.hero-card { position: relative; height: 480px; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
.hero-img { width: 100%; height: 100%; object-fit: cover; transition: transform 10s ease; }
.hero-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(to right, rgba(11, 15, 25, 0.95) 20%, rgba(11, 15, 25, 0.4) 60%, transparent 100%); z-index: 1; }
.hero-content { position: absolute; top: 50%; left: 60px; transform: translateY(-50%); max-width: 600px; z-index: 2; }
.hero-badge { display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 2px; color: #06b6d4; margin-bottom: 15px; }
.hero-content h2 { font-size: 2.8rem; font-weight: 800; line-height: 1.25; color: #ffffff; margin-bottom: 20px; }
.highlight-serif { font-family: 'Playfair Display', serif; font-style: italic; font-weight: 400; background: linear-gradient(to right, #3b82f6, #06b6d4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.hero-content p { font-size: 1rem; line-height: 1.6; color: #94a3b8; margin-bottom: 30px; }
.hero-cta { background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%); color: #ffffff; border: none; font-weight: 700; font-size: 0.95rem; padding: 14px 28px; border-radius: 30px; cursor: pointer; box-shadow: 0 10px 20px rgba(6,182,212,0.3); transition: all 0.3s; }
.hero-cta:hover { transform: translateY(-2px); box-shadow: 0 15px 25px rgba(6,182,212,0.45); }

/* 카테고리 그리드 */
.quick-menu-section { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); padding: 40px; border-radius: 20px; margin-bottom: 50px; backdrop-filter: blur(10px); }
.section-title-wrap { text-align: center; margin-bottom: 35px; }
.section-title-wrap .subtitle { font-size: 11px; letter-spacing: 3px; color: #3b82f6; font-weight: 800; }
.section-title-wrap h3 { font-size: 1.6rem; font-weight: 800; margin-top: 5px; }
.quick-menu-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 15px; }
.menu-item { display: flex; flex-direction: column; align-items: center; gap: 12px; cursor: pointer; padding: 20px 10px; border-radius: 16px; transition: all 0.3s ease; background: rgba(255, 255, 255, 0.01); border: 1px solid transparent; }
.menu-item:hover { background: rgba(255, 255, 255, 0.03); border-color: rgba(6, 182, 212, 0.2); transform: translateY(-5px); }
.menu-icon-wrapper { width: 55px; height: 55px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 22px; transition: background 0.3s; }
.i-tour { background: rgba(59,130,246,0.15); color: #3b82f6; }
.i-culture { background: rgba(139,92,246,0.15); color: #8b5cf6; }
.i-sports { background: rgba(16,185,129,0.15); color: #10b981; }
.i-fest { background: rgba(245,158,11,0.15); color: #f59e0b; }
.i-course { background: rgba(236,72,153,0.15); color: #ec4899; }
.i-shop { background: rgba(6,182,212,0.15); color: #06b6d4; }
.i-stay { background: rgba(99,102,241,0.15); color: #6366f1; }
.menu-label { font-size: 0.85rem; font-weight: 700; color: #cbd5e1; }

/* 추천 리포트 영역 */
.ai-summary-section { background: linear-gradient(135deg, rgba(15, 23, 42, 0.4) 0%, rgba(30, 41, 59, 0.2) 100%); border-radius: 24px; padding: 40px; border: 1px solid rgba(255, 255, 255, 0.06); }
.ai-glow-badge { background: linear-gradient(90deg, #10b981, #06b6d4); color: #ffffff; padding: 4px 10px; font-weight: 800; border-radius: 6px; font-size: 11px; letter-spacing: 1px; }
.ai-summary-header h4 { font-size: 1.5rem; font-weight: 800; color: #f8fafc; margin-top: 10px; }
.reviews-wrapper { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; margin-top: 30px; }
.review-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; overflow: hidden; cursor: pointer; transition: all 0.3s; }
.review-card:hover { transform: translateY(-8px); border-color: rgba(59, 130, 246, 0.3); box-shadow: 0 15px 30px rgba(0,0,0,0.3); }
.review-image-wrap { position: relative; height: 170px; overflow: hidden; }
.review-image-wrap img { width: 100%; height: 100%; object-fit: cover; }
.tag-badge { position: absolute; top: 15px; left: 15px; background-color: rgba(11, 15, 25, 0.85); backdrop-filter: blur(4px); color: #06b6d4; font-size: 9px; font-weight: 800; letter-spacing: 1px; padding: 4px 8px; border-radius: 4px; }
.review-body { padding: 20px; }
.review-top-meta { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 8px; }
.review-title { font-size: 15px; font-weight: 700; line-height: 1.4; color: #ffffff; margin-bottom: 10px; height: 42px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.review-desc { font-size: 13px; color: #94a3b8; line-height: 1.5; margin-bottom: 15px; height: 60px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.review-footer { display: flex; gap: 12px; font-size: 12px; color: #64748b; border-top: 1px solid rgba(255, 255, 255, 0.06); padding-top: 12px; }

/* 북마크 매니저 모달 */
.bookmark-modal-list {
  margin-top: 25px;
  max-height: 300px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bookmark-modal-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.bookmark-modal-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.remove-bookmark {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 11px;
}

.no-bookmarks {
  padding: 40px 0;
  text-align: center;
  color: #64748b;
  font-size: 13px;
}

/* 날씨 위젯 디자인 */
.weather-widget {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  padding: 8px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  position: relative;
}

.weather-glow {
  width: 4px;
  height: 4px;
  background-color: #06b6d4;
  border-radius: 50%;
  box-shadow: 0 0 10px #06b6d4;
}

.weather-location {
  color: #64748b;
}

/* 탐색 탭 레이아웃 */
.category-segment-container { display: flex; justify-content: space-between; align-items: center; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); padding: 10px; border-radius: 40px; margin-bottom: 30px; backdrop-filter: blur(10px); }
.segment-scroll-wrapper { display: flex; gap: 5px; }
.segment-btn { background: none; border: none; color: #94a3b8; padding: 12px 22px; font-size: 0.9rem; font-weight: 700; border-radius: 30px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.25s; }
.segment-btn:hover { color: #ffffff; background-color: rgba(255, 255, 255, 0.04); }
.segment-btn.active { background: #ffffff; color: #0b0f19; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.data-count-text { font-size: 0.8rem; font-weight: 600; color: #06b6d4; margin-right: 20px; }

.tour-layout { display: flex; gap: 30px; height: 650px; }
.tour-list-panel { width: 32%; background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 20px; padding: 24px; display: flex; flex-direction: column; }
.panel-header h2 { font-size: 1.1rem; font-weight: 800; letter-spacing: 0.5px; margin-bottom: 20px; color: #ffffff; }
.tour-list-scroll { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding-right: 5px; }
.tour-list-scroll::-webkit-scrollbar { width: 4px; }
.tour-list-scroll::-webkit-scrollbar-thumb { background-color: rgba(255,255,255,0.1); border-radius: 2px; }

.tour-card-item { padding: 18px; background: rgba(255, 255, 255, 0.01); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 12px; cursor: pointer; transition: all 0.25s; display: flex; flex-direction: column; justify-content: space-between; }
.tour-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.tour-card-item:hover { background-color: rgba(255, 255, 255, 0.03); border-color: rgba(255, 255, 255, 0.1); }
.tour-card-item.active-item { background-color: rgba(59, 130, 246, 0.1); border-color: rgba(59, 130, 246, 0.4); }
.tour-card-item h4 { font-size: 14px; font-weight: 700; color: #ffffff; flex: 1; }
.card-address { font-size: 12px; color: #64748b; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bookmark-btn { background: none; border: none; color: #94a3b8; font-size: 1.1rem; cursor: pointer; padding: 2px; }

.tour-detail-panel { width: 68%; background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 20px; padding: 35px; display: flex; flex-direction: column; overflow: hidden; }
.detail-header-card { border-bottom: 1px solid rgba(255, 255, 255, 0.06); padding-bottom: 25px; margin-bottom: 25px; }
.detail-title-row { display: flex; justify-content: space-between; align-items: center; }
.detail-header-card h3 { font-size: 1.8rem; font-weight: 800; color: #ffffff; }
.bookmark-large-btn { background-color: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 30px; padding: 8px 18px; font-size: 0.8rem; font-weight: 700; color: #cbd5e1; cursor: pointer; transition: all 0.2s; }
.bookmark-large-btn.bookmarked { background-color: rgba(245, 158, 11, 0.15); border-color: rgba(245, 158, 11, 0.4); color: #f59e0b; }
.meta-info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 20px; }
.meta-info-item { display: flex; flex-direction: column; gap: 4px; }
.meta-label { font-size: 11px; font-weight: 800; color: #3b82f6; letter-spacing: 0.5px; }
.meta-value { font-size: 13px; color: #cbd5e1; }
.desc-scroll { flex: 1; overflow-y: auto; margin-bottom: 25px; padding-right: 10px; }
.desc-inner h4 { font-size: 0.95rem; font-weight: 800; margin-bottom: 12px; color: #94a3b8; }
.desc-inner .desc { font-size: 14.5px; line-height: 1.7; color: #cbd5e1; }

.mock-map { position: relative; background-color: #0b0f19; border-radius: 14px; min-height: 200px; display: flex; justify-content: center; align-items: center; border: 1px solid rgba(255,255,255,0.06); overflow: hidden; }
.map-grid-pattern { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-image: radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px); background-size: 15px 15px; }
.map-indicator { position: relative; display: flex; flex-direction: column; align-items: center; z-index: 2; }
.ping-circle { width: 12px; height: 12px; background-color: #06b6d4; border-radius: 50%; position: relative; margin-bottom: 10px; }
.ping-circle::after { content: ''; position: absolute; top: -6px; left: -6px; right: -6px; bottom: -6px; border-radius: 50%; border: 1px solid #06b6d4; animation: radarWave 1.8s infinite; }
.map-title { font-size: 13px; font-weight: 700; color: #ffffff; }

/* 커뮤니티 탭 레이아웃 */
.community-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 35px; }
.community-title-area h2 { font-size: 1.8rem; font-weight: 800; color: #ffffff; }
.search-bar-wrap { display: flex; align-items: center; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 20px; padding: 4px 14px; width: 250px; margin-top: 10px; }
.search-bar-wrap input { background: none; border: none; color: #ffffff; outline: none; width: 100%; font-size: 13px; }
.write-btn { background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%); color: #ffffff; border: none; font-weight: 700; padding: 12px 24px; border-radius: 30px; cursor: pointer; transition: 0.3s; }
.write-btn:hover { transform: translateY(-2px); }

.community-grid-layout { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 30px; }
.community-feed-card { background: rgba(15, 23, 42, 0.4); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; overflow: hidden; cursor: pointer; transition: 0.3s; }
.community-feed-card:hover { transform: translateY(-5px); border-color: rgba(6, 182, 212, 0.2); }
.feed-img-box { height: 180px; overflow: hidden; }
.feed-img-box img { width: 100%; height: 100%; object-fit: cover; }
.feed-content { padding: 24px; }
.feed-date { font-size: 11px; color: #64748b; }
.feed-title { font-size: 16px; font-weight: 700; color: #ffffff; margin-top: 5px; display: flex; justify-content: space-between; }
.feed-preview { font-size: 13px; color: #94a3b8; line-height: 1.6; margin-top: 10px; height: 42px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.feed-footer { display: flex; justify-content: space-between; border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 15px; margin-top: 15px; font-size: 12px; color: #64748b; }

/* 챗봇 시스템 */
.chatbot-floating-container { position: fixed; bottom: 35px; right: 35px; z-index: 1000; }
.floating-btn { width: 65px; height: 65px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%); color: white; border: none; cursor: pointer; box-shadow: 0 8px 25px rgba(6, 182, 212, 0.35); transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
.floating-btn.active { transform: rotate(90deg); background: #1e293b; }
.ai-button-inner { display: flex; align-items: center; justify-content: center; gap: 4px; font-weight: 800; font-size: 14px; }
.chat-window { position: absolute; bottom: 80px; right: 0; width: 380px; height: 520px; background-color: rgba(15, 23, 42, 0.95); backdrop-filter: blur(25px); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; box-shadow: 0 15px 40px rgba(0,0,0,0.4); display: flex; flex-direction: column; overflow: hidden; }
.chat-header { background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.06); padding: 18px; display: flex; justify-content: space-between; align-items: center; }
.ai-logo-wrap { display: flex; align-items: center; gap: 8px; }
.ai-indicator-dot { width: 8px; height: 8px; background-color: #10b981; border-radius: 50%; box-shadow: 0 0 10px #10b981; }
.chat-messages { flex: 1; padding: 20px; overflow-y: auto; background: transparent; display: flex; flex-direction: column; gap: 12px; }
.message-bubble { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 13px; line-height: 1.5; }
.user .message-bubble { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: #ffffff; border-bottom-right-radius: 2px; align-self: flex-end; }
.assistant .message-bubble { background: rgba(255, 255, 255, 0.06); color: #e2e8f0; border-bottom-left-radius: 2px; border: 1px solid rgba(255, 255, 255, 0.04); align-self: flex-start; }
.chat-input-form { display: flex; padding: 15px; border-top: 1px solid rgba(255, 255, 255, 0.06); background-color: rgba(11, 15, 25, 0.5); }
.chat-input-form input { flex: 1; background-color: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 10px; padding: 12px; color: #ffffff; outline: none; }
.chat-input-form button { background: #ffffff; color: #0b0f19; border: none; font-weight: 800; padding: 0 16px; margin-left: 8px; border-radius: 10px; cursor: pointer; }

/* 모달 기초 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(7, 10, 18, 0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(30px); border: 1px solid rgba(255, 255, 255, 0.08); padding: 40px; border-radius: 24px; width: 90%; max-width: 600px; box-shadow: 0 25px 50px rgba(0,0,0,0.5); max-height: 85vh; display: flex; flex-direction: column; }
.modal-top-actions { display: flex; justify-content: space-between; align-items: center; }
.close-top-btn { background: none; border: none; color: #94a3b8; font-size: 1.2rem; cursor: pointer; }

/* 애니메이션 */
@keyframes contentFadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
@keyframes radarWave { 0% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(2.2); opacity: 0; } }
</style>