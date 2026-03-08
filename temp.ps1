$path='src\components\features\RelationshipGraph.tsx'
$lines=Get-Content $path
$out=@()
$inserted=$false
for($i=0;$i -lt $lines.Count;$i++){
    $line=$lines[$i]
    if(-not $inserted -and $line -match 'zIndex: 50,'){
        $out+=$line
        $out+="background: \"#1d1a16\",";
        $out+="border: \"1px solid #3d3328\",";
        $out+="color: \"#f5ede0\",";
        $inserted=$true
        continue
    }
    if($line -match 'className="text-xs font-semibold'){
        $out+=$line
        # skip style block lines
        while($i+1 -lt $lines.Count -and $lines[$i+1] -notmatch '^\s*}}'){
            $i++
        }
        continue
    }
    $out+=$line
}
$out | Set-Content $path
