<template>
  <div class="home-container">
    
    <!-- SECTION 1: 메인 비주얼 배너 슬라이드 (이미지 상단의 가로 카드 레이아웃) -->
    <section class="banner-section">
      <div class="banner-wrapper">
        <!-- 배너 1 -->
        <div class="banner-card active">
          <img src="https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80" alt="서울 야경" />
          <div class="banner-text">
            <h2>비 오는 날 어디 가지?</h2>
            <p>서울 실내 이색 데이트 코스 추천</p>
          </div>
        </div>
        <!-- 배너 2 -->
        <div class="banner-card">
          <img src="https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80" alt="서울 고궁" />
          <div class="banner-text">
            <h2>전통과 현대가 공존하는 곳</h2>
            <p>가을날 걷기 좋은 서울 고궁 투어</p>
          </div>
        </div>
        <!-- 배너 3 -->
        <div class="banner-card">
          <img src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80" alt="남산타워" />
          <div class="banner-text">
            <h2>가을레터 ✉️</h2>
            <p>남산에서 전하는 가을 소식</p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: 구석구석 단축 퀵메뉴 (기능 확장성 자리배치) -->
    <section class="quick-menu-section">
      <h3>완벽한 서울 여행 준비를 위한 추천 서비스</h3>
      <div class="quick-menu-grid">
        <div class="menu-item" @click="navigateTo('/tour')">
          <div class="menu-icon">🗺️</div>
          <span class="menu-label">서울 관광지</span>
        </div>
        <div class="menu-item" @click="navigateTo('/community')">
          <div class="menu-icon">💬</div>
          <span class="menu-label">맛집차트 (후기)</span>
        </div>
        <div class="menu-item disabled">
          <div class="menu-icon">📅</div>
          <span class="menu-label">축제달력</span>
        </div>
        <div class="menu-item disabled">
          <div class="menu-icon">🚶</div>
          <span class="menu-label">추천코스</span>
        </div>
        <div class="menu-item disabled">
          <div class="menu-icon">💳</div>
          <span class="menu-label">관광주민증</span>
        </div>
        <div class="menu-item disabled">
          <div class="menu-icon">📖</div>
          <span class="menu-label">가이드북</span>
        </div>
      </div>
    </section>

    <!-- SECTION 3: AI 요약 및 커뮤니티 후기 연동 보드 (이미지 하단 영역 구현) -->
    <section class="ai-summary-section">
      <div class="ai-summary-header">
        <div class="ai-title">
          <span class="ai-badge">AI</span>
          <h4>AI가 지금 막, 여행기사·사용자 후기를 요약했어요.</h4>
        </div>
        <span class="info-icon" title="사용자 실시간 게시판 후기 데이터를 요약 및 선별하여 노출합니다.">ℹ️</span>
      </div>

      <!-- 실시간 사용자 후기 가로 스크롤 카드 리스트 (커뮤니티 글 연동용 임시 더미데이터) -->
      <div class="reviews-wrapper">
        <div class="review-card" v-for="i in 5" :key="i">
          <span class="tag">사용자 후기</span>
          <div class="review-thumbnail">
            <img :src="`https://picsum.photos/300/180?random=${i}`" alt="후기 이미지" />
          </div>
          <div class="review-body">
            <h5 class="review-title">경복궁 야간 개장 다녀왔어요! (꿀팁 포함)</h5>
            <p class="review-desc">선선한 가을 저녁에 다녀오기 정말 좋습니다. 한복 대여 꿀팁과 한적한 포토존 정보 공유합니다...</p>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

// 페이지 이동용 핸들러
const navigateTo = (path) => {
  router.push(path);
};
</script>

<style scoped>
.home-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px 40px 60px 40px;
}

/* 1. 슬라이드 배너 스타일 */
.banner-section {
  margin-bottom: 40px;
}
.banner-wrapper {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 15px;
}
.banner-card {
  position: relative;
  height: 380px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0,0,0,0.05);
}
.banner-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.banner-card:hover img {
  transform: scale(1.05);
}
.banner-text {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
  padding: 30px 20px 20px 20px;
  color: white;
}
.banner-text h2 {
  font-size: 1.5rem;
  margin-bottom: 5px;
}
.banner-text p {
  font-size: 0.95rem;
  opacity: 0.8;
}

/* 2. 퀵 메뉴 스타일 */
.quick-menu-section {
  background: white;
  padding: 30px;
  border-radius: 16px;
  margin-bottom: 40px;
  border: 1px solid #f1f5f9;
}
.quick-menu-section h3 {
  font-size: 1.2rem;
  font-weight: 800;
  text-align: center;
  margin-bottom: 25px;
}
.quick-menu-grid {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 15px;
}
.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: transform 0.2s;
  width: 100px;
}
.menu-item:hover {
  transform: translateY(-5px);
}
.menu-icon {
  width: 60px;
  height: 60px;
  background-color: #f1f5f9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}
.menu-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #475569;
}
.menu-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.menu-item.disabled:hover {
  transform: none;
}

/* 3. AI 후기 요약 스타일 */
.ai-summary-section {
  background-color: #eff6ff;
  border-radius: 20px;
  padding: 30px;
}
.ai-summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.ai-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ai-badge {
  background-color: #3b82f6;
  color: white;
  padding: 3px 8px;
  font-weight: 800;
  border-radius: 6px;
  font-size: 11px;
}
.ai-summary-header h4 {
  font-size: 1.15rem;
  font-weight: 800;
  color: #1e3a8a;
}
.info-icon {
  cursor: pointer;
  color: #94a3b8;
}

/* 후기 가로 스크롤 영역 */
.reviews-wrapper {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding-bottom: 15px;
}
.reviews-wrapper::-webkit-scrollbar {
  height: 6px;
}
.reviews-wrapper::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}
.review-card {
  flex: 0 0 280px;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  position: relative;
}
.review-card .tag {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: #3b82f6;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: bold;
  z-index: 10;
}
.review-thumbnail {
  height: 140px;
  overflow: hidden;
}
.review-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.review-body {
  padding: 15px;
}
.review-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.review-desc {
  font-size: 12px;
  color: #64748b;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

/* 반응형 분기 */
@media (max-width: 1024px) {
  .banner-wrapper {
    grid-template-columns: 1fr;
  }
  .banner-card {
    height: 250px;
  }
}
</style>