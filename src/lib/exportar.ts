import type { InscricaoSalva } from './supabase';

export function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function formatarDataHora(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export function nomeModalidade(r: InscricaoSalva) {
  return r.modalidade === 'Outra' && r.modalidade_outra ? `Outra · ${r.modalidade_outra}` : r.modalidade;
}

function nomeTipo(r: InscricaoSalva) {
  return r.tipo === 'grupo' ? `Grupo (${r.participantes.length})` : 'Individual';
}

function carimbo() {
  return new Date().toISOString().slice(0, 10);
}

/** Planilha com uma linha por participante, repetindo os dados da inscrição. */
export async function exportarPlanilha(inscricoes: InscricaoSalva[]) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');

  const cabecalho = ['Data', 'Tipo', 'Modalidade', 'Apresentação', 'Nº', 'Nome', 'Igreja', 'ID da inscrição'];
  const linhas = inscricoes.flatMap((r) =>
    r.participantes.map((p, i) => [
      { value: formatarDataHora(r.created_at) },
      { value: nomeTipo(r) },
      { value: nomeModalidade(r) },
      { value: r.apresentacao },
      { value: i + 1, type: Number },
      { value: p.nome },
      { value: p.igreja },
      { value: r.id },
    ]),
  );

  const dados = [cabecalho.map((value) => ({ value, fontWeight: 'bold' as const })), ...linhas];

  await writeXlsxFile(dados, {
    sheet: 'Inscrições',
    columns: [{ width: 16 }, { width: 13 }, { width: 18 }, { width: 44 }, { width: 5 }, { width: 30 }, { width: 26 }, { width: 38 }],
  }).toFile(`inscricoes-${carimbo()}.xlsx`);
}

/** PDF em paisagem com a mesma tabela do painel. */
export async function exportarPdf(inscricoes: InscricaoSalva[], titulo: string) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const margem = 40;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(20, 20, 20);
  doc.text(titulo.toUpperCase(), margem, 52);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(94, 86, 78);
  const total = inscricoes.reduce((a, r) => a + r.participantes.length, 0);
  doc.text(
    `${inscricoes.length} inscrições · ${total} participantes · gerado em ${formatarDataHora(new Date().toISOString())}`,
    margem,
    70,
  );

  autoTable(doc, {
    startY: 88,
    margin: { left: margem, right: margem },
    head: [['Data', 'Tipo', 'Modalidade', 'Apresentação', 'Participantes · Igreja']],
    body: inscricoes.map((r) => [
      formatarData(r.created_at),
      nomeTipo(r),
      nomeModalidade(r),
      r.apresentacao,
      r.participantes.map((p) => `${p.nome} — ${p.igreja}`).join('\n'),
    ]),
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 6, textColor: [20, 20, 20], lineColor: [220, 210, 194], lineWidth: { bottom: 0.5 } },
    headStyles: { fillColor: [20, 20, 20], textColor: [241, 235, 223], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [250, 246, 238] },
    columnStyles: { 0: { cellWidth: 62 }, 1: { cellWidth: 70 }, 2: { cellWidth: 100 }, 3: { cellWidth: 220 } },
    didDrawPage: () => {
      const h = doc.internal.pageSize.getHeight();
      const w = doc.internal.pageSize.getWidth();
      doc.setFontSize(8);
      doc.setTextColor(94, 86, 78);
      doc.text(`Página ${doc.getNumberOfPages()}`, w - margem, h - 20, { align: 'right' });
    },
  });

  doc.save(`inscricoes-${carimbo()}.pdf`);
}
