import { FormEvent, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import Swal from "sweetalert2";
import { exercises } from "../../data/exercises";
import {
  ActionButton,
  Container,
  DraftCard,
  DraftHeader,
  DraftList,
  EditActions,
  ErrorMessage,
  Field,
  FieldGrid,
  Form,
  Input,
  Label,
  ListHeader,
  ListTabs,
  RemoveButton,
  SavedExerciseCard,
  Section,
  SectionTitle,
  Select,
  StudentBadge,
  SuccessMessage,
} from "./styles";

type Student = {
  matricula: string;
  nome: string;
};

type ExerciseDraft = {
  id: number;
  codigo: string;
  exercicio: string;
  type: "a" | "b";
  carga: string;
  series: string;
  repeticoes: string;
};

type SavedExercise = Omit<ExerciseDraft, "id"> & {
  id: string;
};

export function ExerciseUploader() {
  const [matricula, setMatricula] = useState("");
  const [student, setStudent] = useState<Student | null>(null);
  const [studentLoading, setStudentLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [exerciseCode, setExerciseCode] = useState(exercises[0]?.code ?? "");
  const [type, setType] = useState<"a" | "b">("a");
  const [carga, setCarga] = useState("");
  const [series, setSeries] = useState("");
  const [repeticoes, setRepeticoes] = useState("");
  const [drafts, setDrafts] = useState<ExerciseDraft[]>([]);
  const [nextDraftId, setNextDraftId] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [savedExercises, setSavedExercises] = useState<SavedExercise[]>([]);
  const [selectedTrainType, setSelectedTrainType] = useState<"a" | "b">("a");
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [listMessage, setListMessage] = useState("");
  const [editingExercise, setEditingExercise] = useState<SavedExercise | null>(
    null,
  );
  const firestore = getFirestore();

  async function loadExercises(studentMatricula: string) {
    setListLoading(true);
    setListError("");

    try {
      const trainQuery = query(
        collection(firestore, "lista_treinos"),
        where("matricula", "==", studentMatricula),
      );
      const result = await getDocs(trainQuery);
      const loadedExercises = result.docs
        .map((exerciseDoc) => {
          const data = exerciseDoc.data();
          if (data.type !== "a" && data.type !== "b") {
            return null;
          }
          return {
            id: exerciseDoc.id,
            codigo: String(data.codigo ?? ""),
            exercicio: String(data.exercicio ?? ""),
            type: data.type,
            carga: String(data.carga ?? ""),
            series: String(data.series ?? ""),
            repeticoes: String(data.repeticoes ?? ""),
          };
        })
        .filter((exercise): exercise is SavedExercise => exercise !== null);
      setSavedExercises(loadedExercises);
    } catch (error) {
      console.error("Erro ao carregar exercícios:", error);
      setListError("Não foi possível carregar os exercícios desta matrícula.");
    } finally {
      setListLoading(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStudentLoading(true);
    setSearchError("");
    setSuccessMessage("");
    setDrafts([]);
    setSavedExercises([]);
    setListMessage("");
    setEditingExercise(null);

    try {
      const studentQuery = query(
        collection(firestore, "alunos"),
        where("matricula", "==", matricula.trim()),
      );
      const result = await getDocs(studentQuery);

      if (result.empty) {
        setStudent(null);
        setSearchError("Nenhum aluno encontrado para esta matrícula.");
        return;
      }

      if (result.size > 1) {
        setStudent(null);
        setSearchError(
          "Há mais de um aluno com esta matrícula. Verifique o cadastro antes de continuar.",
        );
        return;
      }

      const data = result.docs[0].data();
      setStudent({
        matricula: String(data.matricula),
        nome: String(data.nome ?? ""),
      });
      setSaveError("");
      await loadExercises(String(data.matricula));
    } catch (error) {
      console.error("Erro ao buscar aluno:", error);
      setStudent(null);
      setSearchError("Não foi possível consultar a matrícula. Tente novamente.");
    } finally {
      setStudentLoading(false);
    }
  }

  function handleAddExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const exercise = exercises.find((item) => item.code === exerciseCode);
    if (!exercise) {
      setSaveError("Selecione um exercício válido.");
      return;
    }

    setDrafts((current) => [
      ...current,
      {
        id: nextDraftId,
        codigo: exercise.code,
        exercicio: exercise.name,
        type,
        carga: carga.trim(),
        series: series.trim(),
        repeticoes: repeticoes.trim(),
      },
    ]);
    setNextDraftId((current) => current + 1);
    setCarga("");
    setSeries("");
    setRepeticoes("");
    setSaveError("");
    setSuccessMessage("");
  }

  function handleEditChange(field: keyof Omit<SavedExercise, "id">, value: string) {
    setEditingExercise((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  async function handleUpdateExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingExercise) {
      return;
    }

    setListError("");
    setListMessage("");
    try {
      await updateDoc(doc(firestore, "lista_treinos", editingExercise.id), {
        codigo: editingExercise.codigo,
        exercicio: editingExercise.exercicio,
        type: editingExercise.type,
        carga: editingExercise.carga.trim(),
        series: editingExercise.series.trim(),
        repeticoes: editingExercise.repeticoes.trim(),
      });
      setSavedExercises((current) =>
        current.map((exercise) =>
          exercise.id === editingExercise.id ? editingExercise : exercise,
        ),
      );
      setEditingExercise(null);
      setListMessage("Exercício atualizado com sucesso.");
    } catch (error) {
      console.error("Erro ao atualizar exercício:", error);
      setListError("Não foi possível atualizar o exercício. Tente novamente.");
    }
  }

  async function handleDeleteExercise(exercise: SavedExercise) {
    const confirmation = await Swal.fire({
      title: "Excluir exercício?",
      text: `O exercício "${exercise.exercicio}" será removido desta matrícula.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
    });
    if (!confirmation.isConfirmed) {
      return;
    }

    setListError("");
    setListMessage("");
    try {
      await deleteDoc(doc(firestore, "lista_treinos", exercise.id));
      setSavedExercises((current) =>
        current.filter((item) => item.id !== exercise.id),
      );
      if (editingExercise?.id === exercise.id) {
        setEditingExercise(null);
      }
      setListMessage("Exercício excluído com sucesso.");
    } catch (error) {
      console.error("Erro ao excluir exercício:", error);
      setListError("Não foi possível excluir o exercício. Tente novamente.");
    }
  }

  async function handleDeleteTrainList() {
    const exercisesToDelete = savedExercises.filter(
      (exercise) => exercise.type === selectedTrainType,
    );
    if (exercisesToDelete.length === 0) {
      return;
    }

    const trainName = selectedTrainType.toUpperCase();
    const confirmation = await Swal.fire({
      title: `Excluir toda a lista do treino ${trainName}?`,
      text: `${exercisesToDelete.length} exercício(s) da matrícula ${student?.matricula} serão excluídos permanentemente.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Sim, excluir lista",
      cancelButtonText: "Cancelar",
    });
    if (!confirmation.isConfirmed) {
      return;
    }

    setListLoading(true);
    setListError("");
    setListMessage("");
    try {
      for (let index = 0; index < exercisesToDelete.length; index += 500) {
        const batch = writeBatch(firestore);
        exercisesToDelete
          .slice(index, index + 500)
          .forEach((exercise) =>
            batch.delete(doc(firestore, "lista_treinos", exercise.id)),
          );
        await batch.commit();
      }
      setSavedExercises((current) =>
        current.filter((exercise) => exercise.type !== selectedTrainType),
      );
      setEditingExercise(null);
      setListMessage(`Lista do treino ${trainName} excluída com sucesso.`);
    } catch (error) {
      console.error("Erro ao excluir lista de exercícios:", error);
      if (student) {
        await loadExercises(student.matricula);
      }
      setListError(
        "Não foi possível excluir toda a lista. A relação foi atualizada para refletir os exercícios ainda salvos.",
      );
    } finally {
      setListLoading(false);
    }
  }

  async function handleSaveExercises() {
    if (!student || drafts.length === 0) {
      return;
    }
    if (drafts.length > 500) {
      setSaveError("É possível enviar no máximo 500 exercícios por vez.");
      return;
    }

    setSaving(true);
    setSaveError("");
    setSuccessMessage("");

    try {
      const trainCollection = collection(firestore, "lista_treinos");
      const batch = writeBatch(firestore);
      drafts.forEach((exercise) => {
        batch.set(doc(trainCollection), {
          matricula: student.matricula,
          codigo: exercise.codigo,
          exercicio: exercise.exercicio,
          type: exercise.type,
          carga: exercise.carga,
          series: exercise.series,
          repeticoes: exercise.repeticoes,
          createdAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setSuccessMessage(
        `${drafts.length} exercício(s) enviado(s) para ${student.nome || student.matricula}.`,
      );
      setDrafts([]);
      await loadExercises(student.matricula);
    } catch (error) {
      console.error("Erro ao salvar exercícios:", error);
      setSaveError("Não foi possível salvar os exercícios. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container>
      <Section>
        <SectionTitle>Identificar aluno</SectionTitle>
        <Form onSubmit={handleSearch}>
          <Field>
            <Label htmlFor="exercise-student-matricula">Matrícula</Label>
            <Input
              id="exercise-student-matricula"
              inputMode="numeric"
              maxLength={4}
              pattern="[0-9]{4}"
              placeholder="Digite os 4 números"
              required
              value={matricula}
              onChange={(event) => {
                setMatricula(event.target.value.replace(/\D/g, "").slice(0, 4));
                setStudent(null);
                setDrafts([]);
                setSavedExercises([]);
                setEditingExercise(null);
                setSearchError("");
                setSaveError("");
                setListError("");
                setListMessage("");
              }}
            />
          </Field>
          <ActionButton type="submit" disabled={studentLoading || matricula.length !== 4}>
            {studentLoading ? "Buscando..." : "Buscar aluno"}
          </ActionButton>
        </Form>

        {searchError && <ErrorMessage role="alert">{searchError}</ErrorMessage>}
        {student && (
          <StudentBadge>
            Aluno selecionado: <strong>{student.nome || "Sem nome cadastrado"}</strong>
            <span>Matrícula {student.matricula}</span>
          </StudentBadge>
        )}
      </Section>

      {student && (
        <>
          <Section>
            <ListHeader>
              <SectionTitle>Exercícios cadastrados</SectionTitle>
              <ListTabs aria-label="Selecionar treino">
                {(["a", "b"] as const).map((trainType) => (
                  <button
                    key={trainType}
                    type="button"
                    aria-pressed={selectedTrainType === trainType}
                    className={selectedTrainType === trainType ? "active" : ""}
                    onClick={() => {
                      setSelectedTrainType(trainType);
                      setEditingExercise(null);
                      setListMessage("");
                    }}
                  >
                    Treino {trainType.toUpperCase()}
                  </button>
                ))}
              </ListTabs>
            </ListHeader>

            {listLoading && <p>Carregando exercícios...</p>}
            {listError && <ErrorMessage role="alert">{listError}</ErrorMessage>}
            {!listLoading &&
              !listError &&
              savedExercises.filter(
                (exercise) => exercise.type === selectedTrainType,
              ).length === 0 && <p>Nenhum exercício cadastrado neste treino.</p>}
            <DraftList>
              {savedExercises
                .filter((exercise) => exercise.type === selectedTrainType)
                .map((exercise) => (
                  <SavedExerciseCard key={exercise.id}>
                    {editingExercise?.id === exercise.id ? (
                      <Form onSubmit={handleUpdateExercise}>
                        <FieldGrid>
                          <Field $wide>
                            <Label htmlFor={`edit-name-${exercise.id}`}>
                              Exercício
                            </Label>
                            <Select
                              id={`edit-name-${exercise.id}`}
                              value={editingExercise.codigo}
                              onChange={(event) => {
                                const selected = exercises.find(
                                  (item) => item.code === event.target.value,
                                );
                                if (selected) {
                                  setEditingExercise((current) =>
                                    current
                                      ? {
                                          ...current,
                                          codigo: selected.code,
                                          exercicio: selected.name,
                                        }
                                      : current,
                                  );
                                }
                              }}
                            >
                              {exercises.map((item) => (
                                <option key={item.code} value={item.code}>
                                  {item.name}
                                </option>
                              ))}
                            </Select>
                          </Field>
                          <Field>
                            <Label htmlFor={`edit-type-${exercise.id}`}>
                              Tipo de treino
                            </Label>
                            <Select
                              id={`edit-type-${exercise.id}`}
                              value={editingExercise.type}
                              onChange={(event) =>
                                handleEditChange(
                                  "type",
                                  event.target.value === "b" ? "b" : "a",
                                )
                              }
                            >
                              <option value="a">Treino A</option>
                              <option value="b">Treino B</option>
                            </Select>
                          </Field>
                          <Field>
                            <Label htmlFor={`edit-load-${exercise.id}`}>
                              Carga (kg)
                            </Label>
                            <Input
                              id={`edit-load-${exercise.id}`}
                              type="number"
                              min="0"
                              step="0.5"
                              value={editingExercise.carga}
                              onChange={(event) =>
                                handleEditChange("carga", event.target.value)
                              }
                            />
                          </Field>
                          <Field>
                            <Label htmlFor={`edit-sets-${exercise.id}`}>
                              Séries
                            </Label>
                            <Input
                              id={`edit-sets-${exercise.id}`}
                              type="number"
                              min="1"
                              step="1"
                              required
                              value={editingExercise.series}
                              onChange={(event) =>
                                handleEditChange("series", event.target.value)
                              }
                            />
                          </Field>
                          <Field>
                            <Label htmlFor={`edit-repetitions-${exercise.id}`}>
                              Repetições
                            </Label>
                            <Input
                              id={`edit-repetitions-${exercise.id}`}
                              type="number"
                              min="1"
                              step="1"
                              required
                              value={editingExercise.repeticoes}
                              onChange={(event) =>
                                handleEditChange(
                                  "repeticoes",
                                  event.target.value,
                                )
                              }
                            />
                          </Field>
                        </FieldGrid>
                        <EditActions>
                          <ActionButton type="submit">Salvar alterações</ActionButton>
                          <RemoveButton
                            type="button"
                            onClick={() => setEditingExercise(null)}
                          >
                            Cancelar
                          </RemoveButton>
                        </EditActions>
                      </Form>
                    ) : (
                      <>
                        <DraftHeader>
                          <strong>{exercise.exercicio}</strong>
                          <EditActions>
                            <ActionButton
                              type="button"
                              onClick={() => setEditingExercise(exercise)}
                            >
                              Editar
                            </ActionButton>
                            <RemoveButton
                              type="button"
                              onClick={() => handleDeleteExercise(exercise)}
                            >
                              Excluir
                            </RemoveButton>
                          </EditActions>
                        </DraftHeader>
                        <span>
                          Treino {exercise.type.toUpperCase()} ·{" "}
                          {exercise.series || "-"} série(s) ·{" "}
                          {exercise.repeticoes || "-"} repetição(ões) ·{" "}
                          {exercise.carga ? `${exercise.carga} kg` : "peso corporal"}
                        </span>
                      </>
                    )}
                  </SavedExerciseCard>
                ))}
            </DraftList>
            {listMessage && <SuccessMessage role="status">{listMessage}</SuccessMessage>}
            {savedExercises.some(
              (exercise) => exercise.type === selectedTrainType,
            ) && (
              <RemoveButton
                type="button"
                disabled={listLoading}
                onClick={handleDeleteTrainList}
              >
                Excluir toda a lista do treino {selectedTrainType.toUpperCase()}
              </RemoveButton>
            )}
          </Section>

          <Section>
            <SectionTitle>Adicionar exercício</SectionTitle>
            <Form onSubmit={handleAddExercise}>
              <FieldGrid>
                <Field $wide>
                  <Label htmlFor="exercise-name">Exercício</Label>
                  <Select
                    id="exercise-name"
                    value={exerciseCode}
                    onChange={(event) => setExerciseCode(event.target.value)}
                    required
                  >
                    {exercises.map((exercise) => (
                      <option key={exercise.code} value={exercise.code}>
                        {exercise.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field>
                  <Label htmlFor="exercise-type">Tipo de treino</Label>
                  <Select
                    id="exercise-type"
                    value={type}
                    onChange={(event) => setType(event.target.value as "a" | "b")}
                  >
                    <option value="a">Treino A</option>
                    <option value="b">Treino B</option>
                  </Select>
                </Field>
                <Field>
                  <Label htmlFor="exercise-load">Carga (kg)</Label>
                  <Input
                    id="exercise-load"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="Opcional"
                    value={carga}
                    onChange={(event) => setCarga(event.target.value)}
                  />
                </Field>
                <Field>
                  <Label htmlFor="exercise-sets">Séries</Label>
                  <Input
                    id="exercise-sets"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={series}
                    onChange={(event) => setSeries(event.target.value)}
                  />
                </Field>
                <Field>
                  <Label htmlFor="exercise-repetitions">Repetições</Label>
                  <Input
                    id="exercise-repetitions"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={repeticoes}
                    onChange={(event) => setRepeticoes(event.target.value)}
                  />
                </Field>
              </FieldGrid>
              <ActionButton type="submit">Adicionar à lista</ActionButton>
            </Form>
          </Section>

          {drafts.length > 0 && (
            <Section>
              <SectionTitle>Exercícios para envio ({drafts.length})</SectionTitle>
              <DraftList>
                {drafts.map((exercise) => (
                  <DraftCard key={exercise.id}>
                    <DraftHeader>
                      <strong>{exercise.exercicio}</strong>
                      <RemoveButton
                        type="button"
                        aria-label={`Remover ${exercise.exercicio}`}
                        onClick={() =>
                          setDrafts((current) =>
                            current.filter((item) => item.id !== exercise.id),
                          )
                        }
                      >
                        Remover
                      </RemoveButton>
                    </DraftHeader>
                    <span>
                      Treino {exercise.type.toUpperCase()} · {exercise.series} série(s) ·{" "}
                      {exercise.repeticoes} repetição(ões) ·{" "}
                      {exercise.carga ? `${exercise.carga} kg` : "peso corporal"}
                    </span>
                  </DraftCard>
                ))}
              </DraftList>
              <ActionButton
                type="button"
                onClick={handleSaveExercises}
                disabled={saving || drafts.length === 0}
              >
                {saving ? "Enviando exercícios..." : "Enviar exercícios para matrícula"}
              </ActionButton>
            </Section>
          )}
          {saveError && <ErrorMessage role="alert">{saveError}</ErrorMessage>}
          {successMessage && (
            <SuccessMessage role="status">{successMessage}</SuccessMessage>
          )}
        </>
      )}
    </Container>
  );
}
