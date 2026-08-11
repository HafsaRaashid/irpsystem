// Minimal starting point for deploying the IRP System — not wired into CI/CD yet.
// One App Service (apps/api) and one Static Web App (apps/web), parameterized by env name.

@description('Short environment name, e.g. dev, staging, prod')
param environmentName string = 'dev'

@description('Azure region for all resources')
param location string = resourceGroup().location

var namePrefix = 'irpsystem-${environmentName}'

resource appServicePlan 'Microsoft.Web/serverfarms@2023-01-01' = {
  name: '${namePrefix}-plan'
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
}

resource api 'Microsoft.Web/sites@2023-01-01' = {
  name: '${namePrefix}-api'
  location: location
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      appSettings: [
        { name: 'PORT', value: '8080' }
      ]
    }
  }
}

resource web 'Microsoft.Web/staticSites@2023-01-01' = {
  name: '${namePrefix}-web'
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {}
}

output apiHostName string = api.properties.defaultHostName
output webHostName string = web.properties.defaultHostname
