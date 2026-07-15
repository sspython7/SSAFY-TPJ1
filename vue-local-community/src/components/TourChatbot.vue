<template>
  <div class="chatbot-container">
    <!-- 플로팅 토글 버튼 -->
    <button 
      @click="toggleChat" 
      class="floating-btn"
      :class="{ 'active': isOpen }"
    >
      <span v-if="!isOpen">💬</span>
      <span v-else>✕</span>
    </button>

    <!-- 채팅창 영역 -->
    <div v-if="isOpen" class="chat-window">
      <!-- 헤더 -->
      <div class="chat-header">
        <h3>서울 여행 길잡이 AI 🗺️</h3>
        <span class="status-dot">온라인</span>
      </div>

      <!-- 메시지 히스토리 -->
      <div class="chat-messages" ref="messageContainer">
        <div 
          v-for="(msg, index) in messages" 
          :key="index" 
          :class="['message-wrapper', msg.role]"
        >
          <div class="message-bubble">
            {{ msg.content }}
          </div>
        </div>
        <div v-if="isLoading" class="message-wrapper assistant">
          <div class="message-bubble loading">
            답변을 생각하고 있습니다...
          </div>
        </div>
      </div>

      <!-- 입력창 -->
      <form @submit.prevent="sendMessage" class="chat-input-form">
        <input 
          v-model="userInput" 
          type="text" 
          placeholder="예: 마포구 관광지 추천해줘, 축제 일정 알려줘" 
          :disabled="isLoading"
        />
        <button type="submit" :disabled="isLoading || !userInput.trim()">전송</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue';

// 상태 관리
const isOpen = ref(false);
const userInput = ref('');
const isLoading = ref(false);
const tourData = ref([]);
const messageContainer = ref(null);

// 대화 내역 (시스템 메시지는 화면에 띄우지 않기 위해 UI 렌더링은 user/assistant만 필터링)
const messages = ref([
  { role: 'assistant', content: '안녕하세요! 서울 지역 관광, 축제, 맛집 등 궁금한 점을 물어보세요.' }
]);

// 1. 컴포넌트 마운트 시 public 폴더의 seoul_tour.json 로드[cite: 1, 2]
onMounted(async () => {
  try {
    const res = await fetch('/data/seoul_tour.json');
    const data = await res.json();
    tourData.value = data.items || []; // JSON의 items 배열 주입[cite: 1, 2]
  } catch (error) {
    console.error('관광 데이터를 가져오지 못했습니다:', error);
  }
});

// 토글 함수
const toggleChat = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    scrollToBottom();
  }
};

// 스크롤 최하단 이동 함수
const scrollToBottom = async () => {
  await nextTick();
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
};

// 2. 검색 고도화를 위해 질문 키워드와 매칭되는 JSON 데이터만 골라 컨텍스트 생성[cite: 1, 2]
const getRelevantContext = (query) => {
  if (!tourData.value.length) return '';

  // 질문 속 키워드(예: 마포, 한강, 축제, 맛집, 공원 등)가 포함된 관광지 필터링[cite: 2]
  const keywords = query.split(' ').filter(k => k.length > 1);
  const matched = tourData.value.filter(item => {
    return keywords.some(keyword => 
      (item.title && item.title.includes(keyword)) || 
      (item.addr1 && item.addr1.includes(keyword)) ||
      (item.overview && item.overview.includes(keyword))
    );
  });

  // 상위 5~7개 정도의 정보만 컨텍스트로 요약해 GPT에 주입[cite: 1, 2]
  const contextList = matched.slice(0, 7).map(item => {
    return `[명소명: ${item.title} | 주소: ${item.addr1 || '없음'} | 설명: ${item.overview || '정보 없음'}]`;
  });

  return contextList.join('\n');
};

// 3. 메시지 전송 및 OpenAI API 호출
const sendMessage = async () => {
  if (!userInput.value.trim() || isLoading.value) return;

  const userText = userInput.value;
  messages.value.push({ role: 'user', content: userText });
  userInput.value = '';
  isLoading.value = true;
  await scrollToBottom();

  // 사용자 질문과 매칭되는 JSON 정보 추출[cite: 1, 2]
  const matchedContext = getRelevantContext(userText);

  // OpenAI API 요청에 실을 System 프롬프트 정의
  const systemPrompt = {
    role: 'system',
    content: `
      너는 서울시 공식 관광 가이드 AI 챗봇이야.
      사용자가 질문을 하면 아래에 제공되는 [관광 데이터 정보]를 기반으로 친절하고 구체적으로 답변해줘.
      
      [가이드라인]
      1. 제공하는 데이터가 있다면 그 안의 명칭(title)과 주소(addr1)를 정밀히 대조해 답변해줘[cite: 1, 2].
      2. 사용자가 찾으려는 키워드가 데이터에 없거나 구체적인 질문일 경우, 서울시 일반 관광 지식에 기반해서 답변해도 괜찮아.
      3. 권역별 추천, 축제 일정, 추천 맛집, 이동 경로 등을 물어볼 때 친절하게 가이드라인을 세워서 체계적으로 답해줘.
      4. 모바일 화면을 위해 답변은 핵심만 추려 줄바꿈을 많이 활용하여 읽기 쉽게 구성해줘.

      [관광 데이터 정보]
      ${matchedContext || '현재 질문과 정확히 일치하는 특정 POI 데이터가 사전에 선별되지 않았으나 일반적인 서울 정보로 대답해주세요.'}
    `
  };

  // OpenAI API 호출에 전달할 전체 히스토리 빌드
  const apiMessages = [
    systemPrompt,
    ...messages.value.map(msg => ({ role: msg.role, content: msg.content }))
  ];

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // 가성비가 좋은 4o-mini 모델 추천
        messages: apiMessages,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error('API 응답에 오류가 발생했습니다.');
    }

    const resData = await response.json();
    const assistantReply = resData.choices[0].message.content;

    messages.value.push({ role: 'assistant', content: assistantReply });
  } catch (err) {
    console.error(err);
    messages.value.push({ role: 'assistant', content: '죄송합니다. 서버 통신에 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' });
  } finally {
    isLoading.value = false;
    await scrollToBottom();
  }
};
</script>

<style scoped>
/* 챗봇 전체 컨테이너 */
.chatbot-container {
  position: fixed;
  bottom: 25px;
  right: 25px;
  z-index: 1000;
  font-family: 'Pretendard', -apple-system, sans-serif;
}

/* 플로팅 버튼 */
.floating-btn {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #3b82f6;
  color: white;
  border: none;
  font-size: 28px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}
.floating-btn:hover {
  transform: scale(1.1);
  background-color: #2563eb;
}
.floating-btn.active {
  background-color: #ef4444;
}

/* 채팅 창 */
.chat-window {
  position: absolute;
  bottom: 80px;
  right: 0;
  width: 380px;
  height: 550px;
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

/* 모바일 대응 (화면이 작을 때 꽉 차게 변경) */
@media (max-width: 480px) {
  .chat-window {
    position: fixed;
    bottom: 0;
    right: 0;
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
  .floating-btn {
    bottom: 20px;
    right: 20px;
  }
}

/* 헤더 */
.chat-header {
  background-color: #3b82f6;
  color: white;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.chat-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.status-dot {
  font-size: 11px;
  background-color: #10b981;
  padding: 2px 8px;
  border-radius: 12px;
}

/* 메시지 창 */
.chat-messages {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
  background-color: #f3f4f6;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 메시지 래퍼 및 버블 */
.message-wrapper {
  display: flex;
  width: 100%;
}
.message-wrapper.user {
  justify-content: flex-end;
}
.message-wrapper.assistant {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-line;
}
.user .message-bubble {
  background-color: #3b82f6;
  color: white;
  border-bottom-right-radius: 2px;
}
.assistant .message-bubble {
  background-color: white;
  color: #1f2937;
  border-bottom-left-radius: 2px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.message-bubble.loading {
  color: #9ca3af;
  font-style: italic;
}

/* 입력창 양식 */
.chat-input-form {
  display: flex;
  border-top: 1px solid #e5e7eb;
  padding: 10px;
  background-color: white;
}
.chat-input-form input {
  flex: 1;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 14px;
  outline: none;
}
.chat-input-form input:focus {
  border-color: #3b82f6;
}
.chat-input-form button {
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  margin-left: 8px;
  cursor: pointer;
  font-size: 14px;
}
.chat-input-form button:disabled {
  background-color: #d1d5db;
  cursor: not-allowed;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>