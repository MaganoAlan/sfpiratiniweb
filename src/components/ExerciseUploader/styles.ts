import styled from "styled-components";

export const Container = styled.div`
  width: min(100%, 760px);
  margin: 1rem auto 2rem;
  padding: 0 1rem;
`;

export const Section = styled.section`
  padding: 1.25rem;
  margin-bottom: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
`;

export const SectionTitle = styled.h3`
  margin: 0 0 1rem;
  color: ${({ theme }) => theme.colors.primary[700]};
  font-size: 1.1rem;
`;

export const Form = styled.form`
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;

  & > button {
    flex: 0 0 auto;
    min-width: 150px;
  }

  @media (max-width: 600px) {
    align-items: stretch;
    flex-direction: column;

    & > button {
      width: 100%;
    }
  }
`;

export const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  flex: 1;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const Field = styled.div<{ $wide?: boolean }>`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1;

  ${({ $wide }) =>
    $wide &&
    `
      grid-column: 1 / -1;
    `}
`;

export const Label = styled.label`
  color: #2d2d2d;
  font-size: 0.9rem;
  font-weight: 600;
`;

const fieldStyles = `
  width: 100%;
  min-height: 42px;
  padding: 0.55rem 0.7rem;
  border: 1px solid #c4c4cc;
  border-radius: 6px;
  background: #fff;
  color: #2d2d2d;
  font: inherit;

  &:focus {
    border-color: #4193ff;
    outline: 2px solid rgb(65 147 255 / 20%);
  }
`;

export const Input = styled.input`
  ${fieldStyles}
`;

export const Select = styled.select`
  ${fieldStyles}
`;

export const ActionButton = styled.button`
  min-height: 42px;
  padding: 0.6rem 1rem;
  border: 0;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.primary[600]};
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    filter: brightness(0.92);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const StudentBadge = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  align-items: center;
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 6px;
  background: #eaf4ff;
  color: ${({ theme }) => theme.colors.primary[700]};

  span {
    margin-left: auto;
  }
`;

export const ListHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;

  ${SectionTitle} {
    margin: 0;
  }

  @media (max-width: 600px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

export const ListTabs = styled.div`
  display: flex;
  gap: 0.4rem;

  button {
    padding: 0.45rem 0.8rem;
    border: 1px solid ${({ theme }) => theme.colors.primary[600]};
    border-radius: 6px;
    background: transparent;
    color: ${({ theme }) => theme.colors.primary[600]};
    font: inherit;
    cursor: pointer;
  }

  button.active {
    background: ${({ theme }) => theme.colors.primary[600]};
    color: ${({ theme }) => theme.colors.white};
  }
`;

export const DraftList = styled.div`
  display: grid;
  gap: 0.65rem;
  margin-bottom: 1rem;
`;

export const SavedExerciseCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 7px;
  color: #2d2d2d;
  font-size: 0.9rem;
`;

export const DraftCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 7px;
  color: #2d2d2d;
  font-size: 0.9rem;
`;

export const DraftHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
`;

export const EditActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;

  button {
    min-height: 36px;
    padding: 0.4rem 0.65rem;
  }
`;

export const RemoveButton = styled.button`
  padding: 0.3rem 0.55rem;
  border: 1px solid #c62828;
  border-radius: 5px;
  background: transparent;
  color: #c62828;
  cursor: pointer;

  &:hover {
    background: #fff1f1;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const ErrorMessage = styled.p`
  margin: 0.75rem 0 0;
  color: #b42318;
`;

export const SuccessMessage = styled.p`
  margin: 0.75rem 0;
  color: ${({ theme }) => theme.colors.green[700]};
`;
