import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTask } from '../api/tasks'
import type { UpdateTaskRequest } from '../types/task'

// 할 일 수정(제목·마감) 요청. 성공하면 할 일 목록을 다시 불러온다. (useCreateTask 와 같은 방식)
// 실패(예: 잠긴 주 409 RECORD_LOCKED)는 모달이 error.message 로 보여 준다.
export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, request }: { taskId: number; request: UpdateTaskRequest }) =>
      updateTask(taskId, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}
