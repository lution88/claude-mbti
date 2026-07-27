export type Axis = 'EI' | 'SN' | 'TF' | 'JP'
export type AxisLetter = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P'

export interface QuestionOption {
  text: string
  value: AxisLetter
}

export interface Question {
  id: number
  axis: Axis
  text: string
  optionA: QuestionOption
  optionB: QuestionOption
}

export const questions: Question[] = [
  {
    id: 1,
    axis: 'EI',
    text: '주말에 에너지를 채우는 방법은?',
    optionA: { text: '친구들 만나서 신나게 노는 것', value: 'E' },
    optionB: { text: '집에서 혼자 조용히 쉬는 것', value: 'I' },
  },
  {
    id: 2,
    axis: 'EI',
    text: '새로운 모임에 가면 나는',
    optionA: { text: '먼저 말 걸고 스스럼없이 어울린다', value: 'E' },
    optionB: { text: '분위기를 살피며 지켜본다', value: 'I' },
  },
  {
    id: 3,
    axis: 'EI',
    text: '생각을 정리할 때 나는',
    optionA: { text: '누군가와 말하면서 정리가 된다', value: 'E' },
    optionB: { text: '혼자 충분히 생각한 후 말한다', value: 'I' },
  },
  {
    id: 4,
    axis: 'SN',
    text: '설명서를 볼 때 나는',
    optionA: { text: '구체적인 순서와 사실 위주로 본다', value: 'S' },
    optionB: { text: '전체적인 그림과 가능성을 먼저 본다', value: 'N' },
  },
  {
    id: 5,
    axis: 'SN',
    text: '대화할 때 나는',
    optionA: { text: '실제 겪은 일, 경험 위주로 이야기한다', value: 'S' },
    optionB: { text: '아이디어나 미래 이야기를 즐긴다', value: 'N' },
  },
  {
    id: 6,
    axis: 'SN',
    text: '새로운 일을 배울 때 나는',
    optionA: { text: '검증된 방법을 그대로 따라한다', value: 'S' },
    optionB: { text: '나만의 방식으로 응용해본다', value: 'N' },
  },
  {
    id: 7,
    axis: 'TF',
    text: '결정을 내릴 때 나는',
    optionA: { text: '논리와 원칙을 먼저 따진다', value: 'T' },
    optionB: { text: '사람의 마음과 상황을 먼저 헤아린다', value: 'F' },
  },
  {
    id: 8,
    axis: 'TF',
    text: '친구가 고민을 털어놓으면 나는',
    optionA: { text: '원인을 분석하고 해결책을 제시한다', value: 'T' },
    optionB: { text: '우선 공감하고 마음을 다독인다', value: 'F' },
  },
  {
    id: 9,
    axis: 'TF',
    text: '피드백을 줄 때 나는',
    optionA: { text: '사실을 있는 그대로 솔직하게 말한다', value: 'T' },
    optionB: { text: '상대 기분을 고려해 부드럽게 말한다', value: 'F' },
  },
  {
    id: 10,
    axis: 'JP',
    text: '여행 계획을 세울 때 나는',
    optionA: { text: '일정을 미리 촘촘하게 짜둔다', value: 'J' },
    optionB: { text: '큰 틀만 정하고 즉흥적으로 다닌다', value: 'P' },
  },
  {
    id: 11,
    axis: 'JP',
    text: '마감이 있는 일은',
    optionA: { text: '여유 있게 미리 끝내야 마음이 편하다', value: 'J' },
    optionB: { text: '마감 직전에 몰입해서 끝낸다', value: 'P' },
  },
  {
    id: 12,
    axis: 'JP',
    text: '내 방이나 책상 상태는',
    optionA: { text: '정리정돈이 잘 되어 있는 편이다', value: 'J' },
    optionB: { text: '필요한 걸 그때그때 꺼내 쓰는 편이다', value: 'P' },
  },
]
