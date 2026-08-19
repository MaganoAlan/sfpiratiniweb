import React from "react";
import { SecondaryHeader } from "../../components/SecondaryHeader";
import PdfUploader from "../../components/PdfUploader";
import { Container } from "../AdminDates/styles";
import { Title } from "./styles";
import { ExerciseUploader } from "../../components/ExerciseUploader";

export function Uploads() {
  return (
    <Container>
      <SecondaryHeader title="Uploads" />
      <Title>Upload de avaliação</Title>
      <PdfUploader />
      <Title>Upload de exercícios</Title>
      <ExerciseUploader />
    </Container>
  );
}
