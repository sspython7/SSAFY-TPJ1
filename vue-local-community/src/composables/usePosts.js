import { ref, watch } from 'vue'

export function usePosts() {
  // localStorage에서 데이터 불러오기 (초기값 설정)
  const posts = ref(JSON.parse(localStorage.getItem('local_community_posts') || '[]'))

  // 데이터가 변경될 때마다 localStorage에 자동 저장
  watch(posts, (newPosts) => {
    localStorage.setItem('local_community_posts', JSON.stringify(newPosts))
  }, { deep: true })

  // 1. 게시글 생성 (Create)
  const createPost = (title, content, password) => {
    const newPost = {
      id: Date.now().toString(), // 고유 ID 생성
      title,
      content,
      password, // 프론트엔드 검증용 단순 텍스트 저장
      createdAt: new Date().toISOString()
    }
    posts.value.unshift(newPost) // 최신글이 위로 오도록 추가
    return newPost
  }

  // 2. 게시글 수정 (Update)
  const updatePost = (id, title, content, password) => {
    const index = posts.value.findIndex(p => p.id === id)
    if (index === -1) return { success: false, message: '게시글을 찾을 수 없습니다.' }
    
    // 비밀번호 검증
    if (posts.value[index].password !== password) {
      return { success: false, message: '비밀번호가 일치하지 않습니다.' }
    }

    posts.value[index] = {
      ...posts.value[index],
      title,
      content,
      updatedAt: new Date().toISOString()
    }
    posts.value = [...posts.value] // 반응성 강제 유발
    return { success: true }
  }

  // 3. 게시글 삭제 (Delete)
  const deletePost = (id, password) => {
    const post = posts.value.find(p => p.id === id)
    if (!post) return { success: false, message: '게시글을 찾을 수 없습니다.' }

    // 비밀번호 검증
    if (post.password !== password) {
      return { success: false, message: '비밀번호가 일치하지 않습니다.' }
    }

    posts.value = posts.value.filter(p => p.id !== id)
    return { success: true }
  }

  // 4. 단일 게시글 조회 (Read Detail)
  const getPost = (id) => {
    return posts.value.find(p => p.id === id)
  }

  return {
    posts,
    createPost,
    updatePost,
    deletePost,
    getPost
  }
}