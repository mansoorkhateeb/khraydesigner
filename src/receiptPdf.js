import { jsPDF } from 'jspdf'
import { LOGO_BASE64 } from './assets/logoBase64'
import { formatCurrency, formatDate } from './utils'

export function generateReceiptPDF(receipt) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const w = 210
  const h = 297

  // ── Dark Purple Theme — matches the app ──
  const bgDark      = [10, 10, 15]       // #0a0a0f
  const bgCard      = [22, 22, 30]       // #16161e
  const bgElevated  = [30, 30, 40]       // #1e1e28
  const bgSubtle    = [42, 42, 54]       // #2a2a36
  const purple      = [168, 85, 247]     // #a855f7  khray
  const purpleLight = [192, 132, 252]    // #c084fc
  const purpleDark  = [124, 58, 237]     // #7c3aed
  const textWhite   = [240, 240, 245]    // near white
  const textGray    = [160, 160, 172]    // mid gray
  const textDim     = [110, 110, 125]    // dim gray
  const emerald     = [52, 211, 153]     // #34d399
  const emeraldBg   = [16, 40, 32]       // dark green tint
  const redText     = [248, 113, 113]    // #f87171
  const redBg       = [50, 20, 20]

  const mx = 20
  const cw = w - mx * 2

  // ── Full dark background ──
  doc.setFillColor(...bgDark)
  doc.rect(0, 0, w, h, 'F')

  // ── Purple gradient accent strip at top ──
  doc.setFillColor(...purpleDark)
  doc.rect(0, 0, w, 4, 'F')
  // Lighter purple overlay on right half for gradient feel
  doc.setFillColor(...purple)
  doc.rect(w / 2, 0, w / 2, 4, 'F')

  // ── Header card ──
  let y = 16
  doc.setFillColor(...bgCard)
  doc.roundedRect(mx, y, cw, 38, 4, 4, 'F')

  // Logo
  try {
    doc.addImage(LOGO_BASE64, 'PNG', mx + 8, y + 7, 14, 14)
  } catch {}

  // Brand name
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(...textWhite)
  doc.text('KHRAY', mx + 26, y + 17)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...textDim)
  doc.text('Graphic Design Studio', mx + 27, y + 23)

  // Receipt label — right side with purple accent
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...purple)
  doc.text('RECEIPT', w - mx - 8, y + 12, { align: 'right' })

  // Receipt number
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(...purpleLight)
  doc.text(`#${String(receipt.receiptNumber).padStart(4, '0')}`, w - mx - 8, y + 21, { align: 'right' })

  // Date below number
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(...textDim)
  doc.text(formatDate(receipt.date), w - mx - 8, y + 28, { align: 'right' })

  y += 48

  // ── Bill To & Payment Details — two columns ──
  const colW = (cw - 8) / 2

  // Left card — Billed To
  doc.setFillColor(...bgCard)
  doc.roundedRect(mx, y, colW, 36, 3, 3, 'F')

  // Small purple icon indicator
  doc.setFillColor(...purpleDark)
  doc.roundedRect(mx + 6, y + 7, 3, 14, 1.5, 1.5, 'F')

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(...textDim)
  doc.text('BILLED TO', mx + 14, y + 11)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...textWhite)
  doc.text(receipt.clientName, mx + 14, y + 20)

  if (receipt.clientPhone) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(...textGray)
    doc.text(receipt.clientPhone, mx + 14, y + 27)
  }

  // Right card — Payment Info
  const rx = mx + colW + 8
  doc.setFillColor(...bgCard)
  doc.roundedRect(rx, y, colW, 36, 3, 3, 'F')

  doc.setFillColor(...purpleDark)
  doc.roundedRect(rx + 6, y + 7, 3, 14, 1.5, 1.5, 'F')

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(...textDim)
  doc.text('PAYMENT INFO', rx + 14, y + 11)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...textWhite)
  doc.text(receipt.paymentMethod, rx + 14, y + 20)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(...textGray)
  doc.text(formatDate(receipt.date), rx + 14, y + 27)

  y += 46

  // ── Service Table ──
  doc.setFillColor(...bgCard)
  doc.roundedRect(mx, y, cw, 58, 4, 4, 'F')

  // Table header row
  const thY = y + 5
  doc.setFillColor(...bgElevated)
  doc.roundedRect(mx + 5, thY, cw - 10, 12, 2.5, 2.5, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.setTextColor(...purple)
  doc.text('DESCRIPTION', mx + 11, thY + 8)
  doc.text('QTY', mx + cw - 70, thY + 8, { align: 'center' })
  doc.text('RATE', mx + cw - 45, thY + 8, { align: 'center' })
  doc.text('AMOUNT', mx + cw - 14, thY + 8, { align: 'right' })

  // Data row
  const drY = thY + 18
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.setTextColor(...textWhite)
  doc.text(receipt.serviceType || 'Design Service', mx + 11, drY)

  // Project name subtitle
  if (receipt.projectName) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...textDim)
    doc.text(receipt.projectName, mx + 11, drY + 6)
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...textGray)
  doc.text('1', mx + cw - 70, drY + 2, { align: 'center' })
  doc.text(formatCurrency(receipt.totalAmount), mx + cw - 45, drY + 2, { align: 'center' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...textWhite)
  doc.text(formatCurrency(receipt.amountPaid), mx + cw - 14, drY + 2, { align: 'right' })

  // Subtle separator line
  const sepY = drY + 14
  doc.setDrawColor(...bgSubtle)
  doc.setLineWidth(0.3)
  doc.line(mx + 10, sepY, mx + cw - 10, sepY)

  y += 68

  // ── Totals Section ──
  doc.setFillColor(...bgCard)
  doc.roundedRect(mx, y, cw, 52, 4, 4, 'F')

  const totX = mx + cw / 2 + 10
  const totR = mx + cw - 14

  // Project Total
  let totY = y + 12
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...textDim)
  doc.text('Project Total', totX, totY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...textGray)
  doc.text(formatCurrency(receipt.totalAmount), totR, totY, { align: 'right' })

  // This Payment
  totY += 10
  doc.setTextColor(...textDim)
  doc.text('This Payment', totX, totY)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...emerald)
  doc.text(formatCurrency(receipt.amountPaid), totR, totY, { align: 'right' })

  // Separator
  totY += 6
  doc.setDrawColor(...bgSubtle)
  doc.line(totX, totY, totR, totY)

  // Balance Due / PAID
  totY += 10
  const isPaid = receipt.remaining <= 0

  if (isPaid) {
    // Green "PAID" badge
    doc.setFillColor(...emeraldBg)
    doc.roundedRect(totX - 4, totY - 6, totR - totX + 18, 14, 3, 3, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...emerald)
    doc.text('BALANCE', totX, totY + 2)
    doc.setFontSize(11)
    doc.text('PAID', totR, totY + 2.5, { align: 'right' })
  } else {
    doc.setFillColor(...redBg)
    doc.roundedRect(totX - 4, totY - 6, totR - totX + 18, 14, 3, 3, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...redText)
    doc.text('BALANCE DUE', totX, totY + 2)
    doc.setFontSize(11)
    doc.text(formatCurrency(receipt.remaining), totR, totY + 2.5, { align: 'right' })
  }

  // PAID stamp — diagonal watermark style (only if paid)
  if (isPaid) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(44)
    doc.setTextColor(52, 211, 153, 18) // very subtle emerald
    doc.text('PAID', mx + 18, y + 35, { angle: 15 })
  }

  y += 62

  // ── Thank You footer ──
  doc.setFillColor(...bgCard)
  doc.roundedRect(mx, y, cw, 40, 4, 4, 'F')

  // Purple accent dot
  doc.setFillColor(...purple)
  doc.circle(mx + 14, y + 14, 2.5, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...textWhite)
  doc.text('Thank you!', mx + 22, y + 16)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(...textGray)
  doc.text('It was a pleasure working with you. Looking forward to our', mx + 22, y + 24)
  doc.text('next project together.', mx + 22, y + 30)

  y += 50

  // ── Contact strip ──
  doc.setFillColor(...bgElevated)
  doc.roundedRect(mx, y, cw, 16, 3, 3, 'F')

  // Purple dot before text
  doc.setFillColor(...purple)
  doc.circle(mx + 10, y + 8, 1.5, 'F')

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...textGray)
  doc.text('Mansoor "Khray"  ·  Graphic Designer  ·  4+ Years Experience', mx + 16, y + 9.5)

  // ── Bottom accent strip ──
  doc.setFillColor(...purpleDark)
  doc.rect(0, h - 4, w / 2, 4, 'F')
  doc.setFillColor(...purple)
  doc.rect(w / 2, h - 4, w / 2, 4, 'F')

  // Disclaimer
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6)
  doc.setTextColor(...textDim)
  doc.text('This is a computer-generated receipt and does not require a signature.', w / 2, h - 8, { align: 'center' })

  doc.save(`KHRAY-Receipt-${String(receipt.receiptNumber).padStart(4, '0')}.pdf`)
}
