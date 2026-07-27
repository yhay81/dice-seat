param(
  [Parameter(Mandatory = $true)]
  [string]$BaseUrl
)

$ErrorActionPreference = 'Stop'
$key = 'd8a91e46b75c4a0192ef638bdc209f73'
$hostName = ([Uri]$BaseUrl).Host
$body = @{
  host = $hostName
  key = $key
  keyLocation = "$BaseUrl/$key.txt"
  urlList = @(
    "$BaseUrl/",
    "$BaseUrl/create",
    "$BaseUrl/guide",
    "$BaseUrl/privacy"
  )
} | ConvertTo-Json

Invoke-WebRequest `
  -Uri 'https://api.indexnow.org/indexnow' `
  -Method Post `
  -ContentType 'application/json; charset=utf-8' `
  -Body $body
