import * as cdk from 'aws-cdk-lib/core';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import { Construct } from 'constructs';
import { ApplicationLoadBalancedFargateService } from 'aws-cdk-lib/aws-ecs-patterns';
import path from 'path';

const PORT = 3000;

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const ec2Props: ec2.VpcProps = {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        {
          subnetType: ec2.SubnetType.PUBLIC,
          name: 'public subnet',
        },
      ],
    };

    const vpc = new ec2.Vpc(this, 'vpc', ec2Props);
    const cluster = new ecs.Cluster(this, 'EcsCluster', {
      vpc,
    });

    const webService = new ApplicationLoadBalancedFargateService(
      this,
      'webService',
      {
        cluster,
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
          ),
          containerPort: PORT,
          environment: {
            PORT: PORT.toString(),
          },
        },
      },
    );
  }
}
