import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AcademyInfo,
  AttendanceRecord,
  Batch,
  LedgerEntry,
  Question,
  Quiz,
  Student,
  UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePendingFeeStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["pendingFeeStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingFeeStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllBatches() {
  const { actor, isFetching } = useActor();
  return useQuery<Batch[]>({
    queryKey: ["batches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllAttendance() {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ["attendance"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAttendance();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllLedgerEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<LedgerEntry[]>({
    queryKey: ["ledger"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLedgerEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllQuizzes() {
  const { actor, isFetching } = useActor();
  return useQuery<Quiz[]>({
    queryKey: ["quizzes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllQuizzes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyQuizSubmissions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myQuizSubmissions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyQuizSubmissions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllContactMessages() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["contactMessages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllContactMessages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAcademyInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<AcademyInfo | null>({
    queryKey: ["academyInfo"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAcademyInfo();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (student: Student) => actor!.updateStudent(student),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useUpdateBatch() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (batch: Batch) => actor!.updateBatch(batch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["batches"] }),
  });
}

export function useRecordAttendance() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (record: AttendanceRecord) => actor!.recordAttendance(record),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

export function useAddLedgerEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      date,
      category,
      amount,
      description,
    }: {
      date: bigint;
      category: string;
      amount: bigint;
      description: string;
    }) => actor!.addLedgerEntry(date, category, amount, description),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ledger"] }),
  });
}

export function useCreateQuiz() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      questions,
    }: { title: string; questions: Question[] }) =>
      actor!.createQuiz(title, questions),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quizzes"] }),
  });
}

export function useSubmitQuiz() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      quizId,
      answers,
    }: { quizId: bigint; answers: Array<[bigint, string]> }) =>
      actor!.submitQuiz(quizId, answers),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myQuizSubmissions"] }),
  });
}

export function useSubmitContactMessage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      email,
      message,
    }: { name: string; email: string; message: string }) =>
      actor!.submitContactMessage(name, email, message),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contactMessages"] }),
  });
}

export function useUpdateAcademyInfo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (info: AcademyInfo) => actor!.updateAcademyInfo(info),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academyInfo"] }),
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: UserProfile) => actor!.saveCallerUserProfile(profile),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["callerProfile"] }),
  });
}
