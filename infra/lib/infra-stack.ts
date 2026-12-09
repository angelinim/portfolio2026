import * as cdk from 'aws-cdk-lib/core';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as r53 from 'aws-cdk-lib/aws-route53';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { ApplicationLoadBalancedFargateService } from 'aws-cdk-lib/aws-ecs-patterns';
import path from 'path';
import { Platform } from 'aws-cdk-lib/aws-ecr-assets';
import { ApplicationProtocol } from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import {
  Certificate,
  CertificateValidation,
} from 'aws-cdk-lib/aws-certificatemanager';
import { LoadBalancerTarget } from 'aws-cdk-lib/aws-route53-targets';

const PORT = 3000;
const myDomain = 'angelinim.dev';
const HzId = 'Z098634122CMH5NQ0ESJX';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const vpc = new ec2.Vpc(this, 'vpc', {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        {
          subnetType: ec2.SubnetType.PUBLIC,
          name: 'public subnet',
        },
      ],
    });

    const cluster = new ecs.Cluster(this, 'EcsCluster', {
      vpc,
    });

    const myLogGroup: LogGroup = new LogGroup(this, 'Logger', {
      retention: RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const hz = r53.HostedZone.fromHostedZoneAttributes(this, 'hostedZone', {
      hostedZoneId: HzId,
      zoneName: myDomain,
    });

    const cert = new Certificate(this, 'cert', {
      domainName: myDomain,
      subjectAlternativeNames: [`www.${myDomain}`],
      validation: CertificateValidation.fromDns(hz),
    });

    const webService = new ApplicationLoadBalancedFargateService(
      this,
      'webService',
      {
        cluster,
        domainName: hz.zoneName,
        domainZone: hz,
        protocol: ApplicationProtocol.HTTPS,
        redirectHTTP: true,
        certificate: cert,
        taskSubnets: {
          subnetType: ec2.SubnetType.PUBLIC,
        },
        assignPublicIp: true,
        desiredCount: 1,
        cpu: 256,
        memoryLimitMiB: 512,
        taskImageOptions: {
          image: ecs.ContainerImage.fromAsset(
            path.resolve(__dirname, '../../'),
            { platform: Platform.LINUX_ARM64 },
          ),
          containerPort: PORT,
          environment: {
            PORT: PORT.toString(),
          },
          logDriver: ecs.LogDrivers.awsLogs({
            logGroup: myLogGroup,
            streamPrefix: 'applicationLogger',
          }),
        },
        circuitBreaker: {
          enable: true,
          rollback: true,
        },
        minHealthyPercent: 100,
        runtimePlatform: {
          cpuArchitecture: ecs.CpuArchitecture.ARM64,
          operatingSystemFamily: ecs.OperatingSystemFamily.LINUX,
        },
      },
    );
    webService.targetGroup.configureHealthCheck({
      path: '/api/health',
    });
    webService.targetGroup.setAttribute(
      'deregistration_delay.timeout_seconds',
      '30',
    );

    new r53.ARecord(this, 'wwwRecord', {
      zone: hz,
      recordName: 'www',
      target: r53.RecordTarget.fromAlias(
        new LoadBalancerTarget(webService.loadBalancer),
      ),
    });

    const cfnTaskDef = webService.taskDefinition.node
      .defaultChild as ecs.CfnTaskDefinition;
    cfnTaskDef.addPropertyOverride(
      'ContainerDefinitions.0.LinuxParameters.InitProcessEnabled',
      true,
    );
  }
}
