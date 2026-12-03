<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>{{ $reportName }}</title>
    <style>
        @page {
            margin: 18mm 12mm 18mm 12mm;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10px;
            color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .header {
            border-bottom: 2px solid #1e3a8a;
            padding-bottom: 10px;
            margin-bottom: 12px;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }
        .school-name {
            font-size: 16px;
            font-weight: bold;
            color: #1e3a8a;
            margin: 0 0 2px 0;
        }
        .school-meta {
            font-size: 9px;
            color: #475569;
            margin: 0;
        }
        .report-title-box {
            text-align: right;
        }
        .report-title {
            font-size: 13px;
            font-weight: bold;
            color: #0f172a;
            margin: 0 0 3px 0;
        }
        .meta-line {
            font-size: 8.5px;
            color: #64748b;
        }
        .filters-bar {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 6px 8px;
            margin-bottom: 10px;
            font-size: 8.5px;
            color: #334155;
        }
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        .summary-cell {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            padding: 6px 8px;
            text-align: center;
        }
        .summary-label {
            font-size: 8px;
            color: #1e40af;
            text-transform: uppercase;
        }
        .summary-value {
            font-size: 11px;
            font-weight: bold;
            color: #0f172a;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        table.data-table thead {
            display: table-header-group;
        }
        table.data-table tr {
            page-break-inside: avoid;
        }
        table.data-table th {
            background: #1e3a8a;
            color: #ffffff;
            font-weight: bold;
            text-align: left;
            padding: 6px 6px;
            border: 1px solid #1e3a8a;
            font-size: 9px;
        }
        table.data-table td {
            padding: 5px 6px;
            border: 1px solid #cbd5e1;
            font-size: 9px;
            vertical-align: top;
        }
        table.data-table tbody tr:nth-child(even) {
            background: #f8fafc;
        }
        .signatures {
            margin-top: 24px;
            width: 100%;
            border-collapse: collapse;
            page-break-inside: avoid;
        }
        .signatures td {
            width: 33.33%;
            text-align: center;
            padding-top: 26px;
            font-size: 9px;
            color: #475569;
        }
        .sig-line {
            border-top: 1px solid #64748b;
            width: 70%;
            margin: 0 auto 4px auto;
        }
        .footer {
            position: fixed;
            bottom: -12mm;
            left: 0;
            right: 0;
            font-size: 8px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 4px;
            text-align: center;
        }
        .page-number:after {
            content: "Page " counter(page) " of " counter(pages);
        }
    </style>
</head>
<body>
    <div class="header">
        <table class="header-table">
            <tr>
                <td style="width: 60%;">
                    <p class="school-name">{{ $school['school_name'] ?? 'SchoolOS Academy' }}</p>
                    <p class="school-meta">{{ $school['school_address'] ?? 'Main Campus' }}</p>
                    <p class="school-meta">
                        @if(!empty($school['school_phone'])) Tel: {{ $school['school_phone'] }} @endif
                        @if(!empty($school['school_email'])) | Email: {{ $school['school_email'] }} @endif
                    </p>
                </td>
                <td class="report-title-box" style="width: 40%;">
                    <p class="report-title">{{ $reportName }}</p>
                    <div class="meta-line">Generated: {{ $generatedAt }}</div>
                    <div class="meta-line">Rows: {{ count($rows) }}</div>
                </td>
            </tr>
        </table>
    </div>

    @if(!empty($filters))
        <div class="filters-bar">
            <strong>Applied Filters:</strong>
            @foreach($filters as $k => $v)
                @if($v !== null && $v !== '')
                    <span>{{ str_replace('_', ' ', ucfirst((string) $k)) }}: <strong>{{ is_array($v) ? implode(', ', $v) : $v }}</strong></span>@if(!$loop->last) | @endif
                @endif
            @endforeach
        </div>
    @endif

    @if(!empty($summary))
        <table class="summary-table">
            <tr>
                @foreach($summary as $label => $val)
                    <td class="summary-cell">
                        <div class="summary-label">{{ $label }}</div>
                        <div class="summary-value">{{ $val }}</div>
                    </td>
                @endforeach
            </tr>
        </table>
    @endif

    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 28px;">#</th>
                @foreach($columns as $key => $label)
                    <th>{{ $label }}</th>
                @endforeach
            </tr>
        </thead>
        <tbody>
            @forelse($rows as $index => $row)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    @foreach($columns as $key => $label)
                        <td>{{ $row[$key] ?? '' }}</td>
                    @endforeach
                </tr>
            @empty
                <tr>
                    <td colspan="{{ count($columns) + 1 }}" style="text-align: center; padding: 14px; color: #64748b;">
                        No matching records found for the selected filters.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    @if(in_array($template, ['marksheet', 'fee', 'payroll', 'student'], true))
        <table class="signatures">
            <tr>
                <td><div class="sig-line"></div>Prepared By</td>
                <td><div class="sig-line"></div>Verified By</td>
                <td><div class="sig-line"></div>Principal / Authorized Signatory</td>
            </tr>
        </table>
    @endif

    <div class="footer">
        {{ $school['school_name'] ?? 'SchoolOS' }} — Confidential Institutional Report &nbsp;|&nbsp; <span class="page-number"></span>
    </div>
</body>
</html>
