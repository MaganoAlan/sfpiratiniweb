import { getAuth } from "firebase/auth";
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Container, InputContainer, InputLabel, InputMat } from "./styles";

export function ExerciseUploader() {
  const [userData, setUserData] = useState<any>([]);
  const [trains, setTrains] = useState<any>([]);
  const [uid, setUid] = useState<any>("");
  const [mat, setMat] = useState<any>("");

  const auth = getAuth();
  const firestore = getFirestore();

  useEffect(() => {
    const trainRef = collection(firestore, "lista_treinos");
    if (mat.length === 0) {
      return;
    }
    const t = query(trainRef, where("matricula", "==", mat.matricula));
    let response: any = [];
    async function e() {
      const res = await getDocs(t);
      res.forEach((doc) => {
        const data = doc.data();
        response.push(data);
      });
      setTrains(response);
    }
    e();
  }, [userData]);

  const studentRef = collection(firestore, "alunos");
  const s = query(studentRef, where("id", "==", uid));
  useEffect(() => {
    let response: any = [];
    async function e() {
      const res = await getDocs(s);
      res.forEach((doc) => {
        const { matricula, nome } = doc.data();
        const res = { id: doc.id, matricula, nome };
        response.push(res);
      });
      setUserData(response);
    }
    e();
  }, [uid]);

  useEffect(() => {
    const id = auth.currentUser?.uid;
    setUid(id);
  }, []);
  console.log(trains);

  return (
    <Container>
      <InputContainer>
        <InputLabel>Matrícula</InputLabel>
        <InputMat
          type="text"
          placeholder="Digite a matrícula"
          value={mat}
          onChange={(e) => setMat(e.target.value)}
        />
      </InputContainer>
    </Container>
  );
}
