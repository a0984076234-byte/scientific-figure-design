param(
    [Parameter(Mandatory = $true)][string] $LayoutPath,
    [Parameter(Mandatory = $true)][string] $VsdxPath,
    [Parameter(Mandatory = $true)][string] $PdfPath
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$invariant = [Globalization.CultureInfo]::InvariantCulture
$connectionSection = 7
$geometrySection = 10
$rowLast = -2
$tagLineTo = 139
$tagNamedConnection = 185

function Format-Number([double] $Value) {
    return $Value.ToString('0.###############', $invariant)
}

function Set-Cell($Shape, [string] $Name, [string] $Formula) {
    $cell = $Shape.CellsU($Name)
    $cell.FormulaU = $Formula
}

function Set-Geometry($Shape, [int] $Row, [string] $X, [string] $Y) {
    $xCell = $Shape.CellsSRC($geometrySection, $Row, 0)
    $yCell = $Shape.CellsSRC($geometrySection, $Row, 1)
    $xCell.FormulaU = $X
    $yCell.FormulaU = $Y
}

function Get-Rgb([string] $Hex) {
    $r = [Convert]::ToInt32($Hex.Substring(1, 2), 16)
    $g = [Convert]::ToInt32($Hex.Substring(3, 2), 16)
    $b = [Convert]::ToInt32($Hex.Substring(5, 2), 16)
    return "RGB($r,$g,$b)"
}

function Set-ShapeText($Shape, [string] $Text, [double] $Size, [string] $Ink, [bool] $Bold) {
    $Shape.Text = $Text
    Set-Cell $Shape 'Char.Size' "$(Format-Number $Size) pt"
    Set-Cell $Shape 'Char.Color' (Get-Rgb $Ink)
    Set-Cell $Shape 'Char.Style' ([int] $Bold)
    Set-Cell $Shape 'Para.HorzAlign' '1'
    Set-Cell $Shape 'VerticalAlign' '1'
    foreach ($margin in @('LeftMargin', 'RightMargin', 'TopMargin', 'BottomMargin')) {
        Set-Cell $Shape $margin '0 pt'
    }
}

function Assert-Glue($Page, $Edge, $NodeShapes, $PortRows) {
    $line = $Page.Shapes.ItemU("edge-$($Edge.id)")
    if ($line.OneD -eq 0) { throw "Edge $($Edge.id) is not a 1-D Visio shape." }
    foreach ($end in @('from', 'to')) {
        $endpoint = $Edge.$end
        $node = $NodeShapes[$endpoint.node]
        $row = $PortRows[$endpoint.node][$endpoint.port]
        $xCell = $node.CellsSRC($connectionSection, $row, 0)
        $endpointName = if ($end -eq 'from') { 'BeginX' } else { 'EndX' }
        $matched = $false
        for ($index = 1; $index -le $line.Connects.Count; $index++) {
            $connection = $line.Connects.Item($index)
            if ($connection.FromCell.Name -eq $endpointName -and
                $connection.ToSheet.ID -eq $node.ID -and $connection.ToCell.Name -eq $xCell.Name) {
                $matched = $true
                break
            }
        }
        if (!$matched) { throw "Edge $($Edge.id): no $endpointName glue to $($endpoint.node).$($endpoint.port)." }
    }
}

if ((Test-Path -LiteralPath $VsdxPath) -or (Test-Path -LiteralPath $PdfPath)) {
    throw 'The Visio staging files already exist.'
}
$figure = Get-Content -Raw -LiteralPath $LayoutPath -Encoding UTF8 | ConvertFrom-Json
$width = [double] $figure.page.width
$height = [double] $figure.page.height
$ports = @{
    top = @('Width*0.5', 'Height')
    right = @('Width', 'Height*0.5')
    bottom = @('Width*0.5', '0 in')
    left = @('0 in', 'Height*0.5')
}
$nodeShapes = @{}
$portRows = @{}
$app = $null
$document = $null

try {
    $app = New-Object -ComObject 'Visio.InvisibleApp'
    $app.AlertResponse = 7
    $app.AutoLayout = $false
    $document = $app.Documents.Add('')
    $page = $document.Pages.Item(1)
    $page.Name = 'Figure'
    $page.AutoSize = $false
    $sheet = $page.PageSheet
    Set-Cell $sheet 'PageWidth' "$(Format-Number $width) pt"
    Set-Cell $sheet 'PageHeight' "$(Format-Number $height) pt"

    foreach ($node in $figure.nodes) {
        $shape = $page.DrawRectangle(
            ($node.x / 72), (($height - $node.y - $node.height) / 72),
            (($node.x + $node.width) / 72), (($height - $node.y) / 72)
        )
        $shape.NameU = "node-$($node.id)"
        Set-Cell $shape 'LineWeight' '0.85 pt'
        Set-Cell $shape 'LineColor' (Get-Rgb $node.stroke)
        Set-Cell $shape 'LinePattern' '1'
        Set-Cell $shape 'FillPattern' '1'
        Set-Cell $shape 'FillForegnd' (Get-Rgb $node.fill)
        Set-Cell $shape 'Rounding' '3 pt'
        Set-ShapeText $shape $node.label $node.fontSize $node.ink $node.bold
        $nodeShapes[$node.id] = $shape
        $rows = @{}
        if ($shape.SectionExists($connectionSection, 0) -eq 0) {
            [void] $shape.AddSection($connectionSection)
        }
        foreach ($port in @('top', 'right', 'bottom', 'left')) {
            $row = $shape.AddNamedRow($connectionSection, $port, $tagNamedConnection)
            $xCell = $shape.CellsSRC($connectionSection, $row, 0)
            $yCell = $shape.CellsSRC($connectionSection, $row, 1)
            $xCell.FormulaU = $ports[$port][0]
            $yCell.FormulaU = $ports[$port][1]
            $rows[$port] = $row
        }
        $portRows[$node.id] = $rows
    }

    foreach ($edge in $figure.edges) {
        $start = $edge.points[0]
        $end = $edge.points[-1]
        $line = $page.DrawLine(
            ($start.x / 72), (($height - $start.y) / 72),
            ($end.x / 72), (($height - $end.y) / 72)
        )
        $line.NameU = "edge-$($edge.id)"
        Set-Cell $line 'LineWeight' '1.05 pt'
        Set-Cell $line 'LineColor' (Get-Rgb $edge.stroke)
        $pattern = if ($edge.kind -eq 'update') { '2' } else { '1' }
        Set-Cell $line 'LinePattern' $pattern
        Set-Cell $line 'BeginArrow' '0'
        Set-Cell $line 'EndArrow' '4'
        Set-Cell $line 'EndArrowSize' '2'

        $fromNode = $nodeShapes[$edge.from.node]
        $toNode = $nodeShapes[$edge.to.node]
        $fromRow = $portRows[$edge.from.node][$edge.from.port]
        $toRow = $portRows[$edge.to.node][$edge.to.port]
        $line.CellsU('BeginX').GlueTo($fromNode.CellsSRC($connectionSection, $fromRow, 0))
        $line.CellsU('EndX').GlueTo($toNode.CellsSRC($connectionSection, $toRow, 0))

        # Project each page waypoint into the connector's rotating local coordinate system.
        if ($edge.points.Count -gt 2) {
            $row = 2
            for ($index = 1; $index -lt $edge.points.Count - 1; $index++) {
                $point = $edge.points[$index]
                $dx = "($(Format-Number $point.x) pt-BeginX)"
                $dy = "($(Format-Number ($height - $point.y)) pt-BeginY)"
                Set-Geometry $line $row "$dx*COS(Angle)+$dy*SIN(Angle)" "$dy*COS(Angle)-$dx*SIN(Angle)"
                $row = $line.AddRow($geometrySection, $rowLast, $tagLineTo)
            }
            Set-Geometry $line $row 'Width' '0 in'
        }

        if ($edge.PSObject.Properties['label']) {
            $label = $edge.label
            $size = if ($label.PSObject.Properties['fontSize']) { [double] $label.fontSize } else { 7.8 }
            $left = [Math]::Max(0, 2 * $label.x - $width)
            $right = [Math]::Min($width, 2 * $label.x)
            $halfHeight = [Math]::Min($size, [Math]::Min($label.y, $height - $label.y))
            if ($left -eq $right -or $halfHeight -eq 0) { throw "Label for $($edge.id) needs an inset anchor." }
            $text = $page.DrawRectangle(
                ($left / 72), (($height - $label.y - $halfHeight) / 72),
                ($right / 72), (($height - $label.y + $halfHeight) / 72)
            )
            $text.NameU = "label-$($edge.id)"
            Set-Cell $text 'FillPattern' '0'
            Set-Cell $text 'LinePattern' '0'
            Set-ShapeText $text $label.text $size $edge.stroke $false
        }
    }

    $document.SaveAs($VsdxPath)
    $document.Close()
    $document = $null
    $document = $app.Documents.Open($VsdxPath)
    $page = $document.Pages.Item(1)
    $actualWidth = 72 * $page.PageSheet.CellsU('PageWidth').ResultIU
    $actualHeight = 72 * $page.PageSheet.CellsU('PageHeight').ResultIU
    if ([Math]::Abs($actualWidth - $width) -gt 0.1 -or [Math]::Abs($actualHeight - $height) -gt 0.1) {
        throw "Drawing size changed to $actualWidth x $actualHeight pt after reopening."
    }
    foreach ($node in $figure.nodes) {
        $shape = $page.Shapes.ItemU("node-$($node.id)")
        if ($shape.Text.TrimEnd([char[]] "`r`n") -cne $node.label) { throw "Node $($node.id) text changed after reopening." }
        $nodeShapes[$node.id] = $shape
    }
    foreach ($edge in $figure.edges) {
        Assert-Glue $page $edge $nodeShapes $portRows
        if ($edge.PSObject.Properties['label']) {
            $shape = $page.Shapes.ItemU("label-$($edge.id)")
            if ($shape.Text.TrimEnd([char[]] "`r`n") -cne $edge.label.text) {
                throw "Edge $($edge.id) label changed after reopening."
            }
        }
    }
    $document.ExportAsFixedFormat(1, $PdfPath, 1, 0, 1, 1, $false, $true, $false, $true, $false)
    Write-Output "Visio $($app.Version): reopened the VSDX, checked native labels and $($figure.edges.Count) glued edges, and exported its PDF."
} finally {
    try {
        if ($null -ne $document) {
            $document.Saved = $true
            $document.Close()
        }
    } finally {
        if ($null -ne $app) {
            $app.Quit()
            [void] [Runtime.InteropServices.Marshal]::FinalReleaseComObject($app)
        }
    }
}
