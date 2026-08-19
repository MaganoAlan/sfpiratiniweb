import { SecondaryHeader } from "../../components/SecondaryHeader";
import { Container } from "../Home/styles";
import { BtnContainer, EmailLabel, Img, PixInput } from "./styles";
import pixImage from "../../assets/pix.png"; // Adjust the path as necessary
import DefaultButton from "../../components/DefaultButton";
import Swal from "sweetalert2";

export function Payment() {
  function copiarPix(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        Swal.fire({
          title: "Sucesso!",
          text: "Você copiou o PIX com sucesso! Agora é só colar no app do seu banco e pagar utilizando a chave email.",
          icon: "success",
          confirmButtonText: "OK",
        });
      })
      .catch((err) => {
        console.error("Erro ao copiar o PIX: ", err);
      });
  }
  return (
    <Container>
      <SecondaryHeader title="Pagamento via PIX" />
      {/* <Img src={pixImage} /> */}
      <EmailLabel>Chave PIX: wagnercardoso.edf@gmail.com</EmailLabel>
      {/* <PixInput disabled value="wagnercardoso.edf@gmail.com" /> */}
      <BtnContainer>
        <DefaultButton
          title="Copiar PIX"
          onClick={() => copiarPix("wagnercardoso.edf@gmail.com")}
        />
      </BtnContainer>
    </Container>
  );
}
